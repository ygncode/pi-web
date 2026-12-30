package provenance

import (
	"encoding/hex"
	"encoding/json"
	"os"
	"strings"
	"testing"

	"github.com/sigstore/sigstore-go/pkg/fulcio/certificate"
	"github.com/sigstore/sigstore-go/pkg/root"
)

// The real answer of npm for beta.53, and Sigstore's keys of that day.
const (
	version = "0.0.1-beta.53"
	digest  = "e97715717fa67910920729222f11da73d5324dfebaf679b1342c9edc5553528fe9408cc824cdbf502b900a9c5e6409f07b53acd9237bd55c4b0e3fe15492cd26"
)

func TestCheck(t *testing.T) {
	trusted, err := root.NewTrustedRootFromPath("testdata/trusted_root.json")
	if err != nil {
		t.Fatal(err)
	}
	answer, err := os.ReadFile("testdata/beta53.json")
	if err != nil {
		t.Fatal(err)
	}
	replace := func(old, new string) []byte {
		changed := strings.ReplaceAll(string(answer), old, new)
		if changed == string(answer) {
			t.Fatalf("%q is not in the answer", old)
		}
		return []byte(changed)
	}
	for name, tc := range map[string]struct {
		answer                []byte
		name, version, digest string
		wantErr               string
	}{
		"the real package":     {answer, PiWeb, version, digest, ""},
		"other bytes":          {answer, PiWeb, version, "00" + digest[2:], "digest does not match"},
		"another version":      {answer, PiWeb, "0.0.1-beta.54", digest, "certificate identity"},
		"the other package":    {answer, PiRemote, version, digest, "about another package"},
		"without provenance":   {replace(predicateType, "https://example.test"), PiWeb, version, digest, "no provenance"},
		"nothing published":    {[]byte(`{}`), PiWeb, version, digest, "no provenance"},
		"a changed statement":  {tamperedPayload(t, answer), PiWeb, version, digest, "payload hash"},
		"not an answer of npm": {[]byte(`<html>`), PiWeb, version, digest, "invalid character"},
	} {
		t.Run(name, func(t *testing.T) {
			sum, _ := hex.DecodeString(tc.digest)
			err := check(tc.answer, trusted, repositorySource, tc.name, tc.version, sum)
			if tc.wantErr == "" {
				if err != nil {
					t.Fatal(err)
				}
				return
			}
			if err == nil || !strings.Contains(err.Error(), tc.wantErr) {
				t.Fatalf("err = %v, want %q", err, tc.wantErr)
			}
		})
	}
}

// Somebody who takes over the name of the repository or its owner has another number.
func TestCheckKnowsTheRepositoryByItsNumber(t *testing.T) {
	trusted, err := root.NewTrustedRootFromPath("testdata/trusted_root.json")
	if err != nil {
		t.Fatal(err)
	}
	answer, err := os.ReadFile("testdata/beta53.json")
	if err != nil {
		t.Fatal(err)
	}
	sum, _ := hex.DecodeString(digest)
	repository, owner := repositorySource, repositorySource
	repository.SourceRepositoryIdentifier = "1"
	owner.SourceRepositoryOwnerIdentifier = "1"
	for name, source := range map[string]certificate.Extensions{"repository": repository, "owner": owner} {
		if err := check(answer, trusted, source, PiWeb, version, sum); err == nil || !strings.Contains(err.Error(), "certificate identity") {
			t.Errorf("another %s: %v", name, err)
		}
	}
}

// tamperedPayload swaps the signed statements of npm's two attestations, so the
// one of the workflow carries a statement it did not sign.
func tamperedPayload(t *testing.T, answer []byte) []byte {
	t.Helper()
	var published map[string][]map[string]any
	if err := json.Unmarshal(answer, &published); err != nil {
		t.Fatal(err)
	}
	envelope := func(i int) map[string]any {
		return published["attestations"][i]["bundle"].(map[string]any)["dsseEnvelope"].(map[string]any)
	}
	envelope(0)["payload"], envelope(1)["payload"] = envelope(1)["payload"], envelope(0)["payload"]
	changed, _ := json.Marshal(published)
	return changed
}
