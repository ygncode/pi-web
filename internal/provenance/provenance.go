// Package provenance checks that an npm package of pi-web was built by pi-web's
// own release workflow on GitHub. npm publishes that statement with the package,
// signed through Sigstore, so a stolen npm token is not enough to publish an
// update that a machine installs.
package provenance

import (
	"context"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"

	"github.com/sigstore/sigstore-go/pkg/bundle"
	"github.com/sigstore/sigstore-go/pkg/fulcio/certificate"
	"github.com/sigstore/sigstore-go/pkg/root"
	"github.com/sigstore/sigstore-go/pkg/tuf"
	"github.com/sigstore/sigstore-go/pkg/verify"
)

// Changing any of these needs a release that knows both the old and the new
// value first: installed versions accept nothing else. See docs/dev/releasing.md.
const (
	PiWeb      = "@ygncode/pi-web"
	PiRemote   = "@ygncode/pi-remote" // the same program and extension, see docs/dev/releasing.md
	repository = "https://github.com/ygncode/pi-web"
	workflow   = repository + "/.github/workflows/release.yml"
	issuer     = "https://token.actions.githubusercontent.com"
	// GitHub's numbers of the repository and its owner. They stay when either is
	// renamed, and differ for somebody who takes the old name.
	repositoryID = "1230966999"
	ownerID      = "43512629"

	attestationsURL = "https://registry.npmjs.org/-/npm/v1/attestations/"
	predicateType   = "https://slsa.dev/provenance/v1"
	maxAnswer       = 4 << 20
)

var repositorySource = certificate.Extensions{
	SourceRepositoryURI: repository, SourceRepositoryIdentifier: repositoryID,
	SourceRepositoryOwnerIdentifier: ownerID,
}

// Check fails unless the package name of this version, with this SHA-512, was built
// from its tag by the release workflow. It asks npm and Sigstore.
func Check(ctx context.Context, name, version string, sha512 []byte) error {
	answer, err := fetch(ctx, attestationsURL+url.PathEscape(name+"@"+version))
	if err != nil {
		return fmt.Errorf("npm did not give the proof of where %s %s was built: %w", name, version, err)
	}
	options := tuf.DefaultOptions().WithContext(ctx).WithDisableLocalCache()
	trusted, err := root.FetchTrustedRootWithOptions(options)
	if err != nil {
		return fmt.Errorf("the keys to check the package with could not be loaded from Sigstore: %w", err)
	}
	if err := check(answer, trusted, repositorySource, name, version, sha512); err != nil {
		return fmt.Errorf("%s %s is not proven to be built by %s: %w", name, version, repository, err)
	}
	return nil
}

func check(answer []byte, trusted root.TrustedMaterial, source certificate.Extensions, name, version string, sha512 []byte) error {
	var published struct {
		Attestations []struct {
			PredicateType string          `json:"predicateType"`
			Bundle        json.RawMessage `json:"bundle"`
		} `json:"attestations"`
	}
	if err := json.Unmarshal(answer, &published); err != nil {
		return err
	}
	verifier, err := verify.NewVerifier(trusted,
		verify.WithSignedCertificateTimestamps(1), verify.WithTransparencyLog(1), verify.WithObserverTimestamps(1))
	if err != nil {
		return err
	}
	tag := "refs/tags/v" + version
	san, err := verify.NewSANMatcher(workflow+"@"+tag, "")
	if err != nil {
		return err
	}
	issuedBy, err := verify.NewIssuerMatcher(issuer, "")
	if err != nil {
		return err
	}
	source.SourceRepositoryRef = tag
	identity, err := verify.NewCertificateIdentity(san, issuedBy, source)
	if err != nil {
		return err
	}
	policy := verify.NewPolicy(verify.WithArtifactDigest("sha512", sha512), verify.WithCertificateIdentity(identity))

	for _, attestation := range published.Attestations {
		if attestation.PredicateType != predicateType {
			continue
		}
		var signed bundle.Bundle
		if err := signed.UnmarshalJSON(attestation.Bundle); err != nil {
			return err
		}
		result, err := verifier.Verify(&signed, policy)
		if err != nil {
			return err
		}
		return checkStatement(result, name, version, hex.EncodeToString(sha512))
	}
	return errors.New("the package has no provenance")
}

// checkStatement: the signature covers a statement, which must be about this
// package and version.
func checkStatement(result *verify.VerificationResult, name, version, digest string) error {
	if result.Statement == nil || result.Statement.PredicateType != predicateType {
		return errors.New("the signed statement is not a provenance")
	}
	want := "pkg:npm/" + strings.Replace(name, "@", "%40", 1) + "@" + version
	for _, subject := range result.Statement.Subject {
		if subject.Name == want && subject.Digest["sha512"] == digest {
			return nil
		}
	}
	return errors.New("the signed statement is about another package")
}

func fetch(ctx context.Context, address string) ([]byte, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, address, nil)
	if err != nil {
		return nil, err
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("npm answers %s", res.Status)
	}
	return io.ReadAll(io.LimitReader(res.Body, maxAnswer))
}
