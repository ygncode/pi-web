package server

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
)

// ErrPinned: the package has a version in pi's settings.
var ErrPinned = errors.New("pi's settings keep")

// LockPiSettings holds pi's own lock of its settings.json: pi neither reads nor
// writes the file until unlock. Hold it only for moments, pi waits 200 ms.
func LockPiSettings(path string) (unlock func(), err error) { return lockPiFile(path) }

// WithPiPackage returns pi's settings with source, such as
// "npm:@ygncode/pi-web@beta", added when they have no entry for the npm package
// name. An entry that follows a channel stays as it is.
//
// An entry with a version is ErrPinned, unless it is the only one and for the version
// unpin: it gets source, and the caller puts that version in place. A pi that read it before the package
// changed would put that version back, and it reads long before it looks.
func WithPiPackage(settings []byte, name, source, unpin string) ([]byte, error) {
	root, err := parseOrEmpty(settings)
	if err != nil {
		return nil, fmt.Errorf("pi's settings are %w: %v", errPiSettingsInvalid, err)
	}
	var entries []json.RawMessage
	if raw, ok := root.values["packages"]; ok {
		if err := json.Unmarshal(raw, &entries); err != nil {
			return nil, fmt.Errorf("packages in pi's settings is not a list: %w", err)
		}
	}
	found, pinned := 0, -1
	for i, entry := range entries {
		spec, isNpm := strings.CutPrefix(piPackageSource(entry), "npm:")
		version, isPackage := strings.CutPrefix(strings.TrimSpace(spec), name)
		if !isNpm || !isPackage || version != "" && version[0] != '@' {
			continue
		}
		found++
		if unpin != "" && version == "@"+unpin {
			pinned = i
		} else if version != "" && version != "@beta" && version != "@latest" {
			return nil, fmt.Errorf("%w %s at %s; to follow new versions again, run /pi-web update in pi on this computer",
				ErrPinned, name, strings.TrimPrefix(version, "@"))
		}
	}
	switch {
	case found == 0:
		entries = append(entries, marshalJSONNoEscape(source))
	case pinned < 0:
		return settings, nil
	case found > 1:
		return nil, fmt.Errorf("%w %s at %s, and have another entry for it", ErrPinned, name, unpin)
	default:
		if entries[pinned], err = withPackageSource(entries[pinned], source); err != nil {
			return nil, err
		}
	}
	root.setValue("packages", entries)
	return root.indented()
}

// HasPiPackage is whether pi's settings have an entry for the npm package name, with
// or without a version. False for settings that cannot be read.
func HasPiPackage(settings []byte, name string) bool {
	var root struct {
		Packages []json.RawMessage `json:"packages"`
	}
	_ = json.Unmarshal(bytes.TrimPrefix(settings, []byte("\xef\xbb\xbf")), &root)
	return slices.ContainsFunc(root.Packages, func(entry json.RawMessage) bool {
		source := strings.TrimSpace(piPackageSource(entry))
		return source == "npm:"+name || strings.HasPrefix(source, "npm:"+name+"@")
	})
}

var (
	sourceOfPiWeb = regexp.MustCompile(`[/:]pi-(web|remote)(\.git)?([@#][^/]*)?$`)
	gitSource     = regexp.MustCompile(`^(?:git:)?(?:[a-z+]+://)?(?:[^@/]+@)?([^/:]+)(?::\d+/|[:/])(.+?)(?:\.git)?(?:[@#][^/]*)?$`)
	piWebName     = regexp.MustCompile(`^@ygncode/pi-(web|remote)$`)
)

// OtherPiWeb is the entry of pi's settings that is a pi-web from a folder or from git,
// also of a fork, or "". pi does not start with two packages that have the same tools.
func OtherPiWeb(settings []byte, agentDir string) string {
	var root struct {
		Packages []json.RawMessage `json:"packages"`
	}
	_ = json.Unmarshal(bytes.TrimPrefix(settings, []byte("\xef\xbb\xbf")), &root)
	home, _ := os.UserHomeDir()
	for _, entry := range root.Packages {
		source := strings.TrimSpace(piPackageSource(entry))
		if source == "" || strings.HasPrefix(source, "npm:@ygncode/") {
			continue
		}
		folder := source
		if rest, ok := strings.CutPrefix(source, "~/"); ok {
			folder = filepath.Join(home, rest)
		} else if !filepath.IsAbs(source) {
			folder = filepath.Join(agentDir, source)
		}
		folders := []string{folder}
		if parts := gitSource.FindStringSubmatch(source); parts != nil {
			folders = append(folders, filepath.Join(agentDir, "git/"+parts[1], parts[2]))
		}
		if sourceOfPiWeb.MatchString(source) || slices.ContainsFunc(folders, isInPiWeb) {
			return source
		}
	}
	return ""
}

// isInPiWeb also finds the package of an entry for one file in it.
func isInPiWeb(path string) bool {
	for ; ; path = filepath.Dir(path) {
		var manifest struct {
			Name string `json:"name"`
		}
		content, err := os.ReadFile(filepath.Join(path, "package.json"))
		if err == nil && json.Unmarshal(content, &manifest) == nil && piWebName.MatchString(manifest.Name) {
			return true
		}
		if path == filepath.Dir(path) {
			return false
		}
	}
}

// withPackageSource keeps what else the user set for the entry.
func withPackageSource(entry json.RawMessage, source string) (json.RawMessage, error) {
	var plain string
	if json.Unmarshal(entry, &plain) == nil {
		return marshalJSONNoEscape(source), nil
	}
	object, err := parseOrderedJSON(entry)
	if err != nil {
		return nil, err
	}
	object.setValue("source", source)
	return object.encode(), nil
}

// WithoutPiPackage undoes WithPiPackage in settings that somebody else changed since,
// and keeps the rest. before are the settings from before it, which can have a pinned
// entry. An entry with another source is not from there: an error.
func WithoutPiPackage(settings, before []byte, name, source string) ([]byte, error) {
	old, err := pinnedSource(before, name)
	if err != nil {
		return nil, err
	}
	root, err := parseOrEmpty(settings)
	if err != nil {
		return nil, fmt.Errorf("pi's settings are %w: %v", errPiSettingsInvalid, err)
	}
	raw, ok := root.values["packages"]
	if !ok {
		return settings, nil
	}
	changed := false
	var entries, kept []json.RawMessage
	if err := json.Unmarshal(raw, &entries); err != nil {
		return nil, fmt.Errorf("packages in pi's settings is not a list: %w", err)
	}
	for _, entry := range entries {
		found := piPackageSource(entry)
		if found == source && old == "" {
			continue
		}
		if found == source {
			if entry, err = withPackageSource(entry, old); err != nil {
				return nil, err
			}
			kept, changed = append(kept, entry), true
			continue
		}
		if found == "npm:"+name || strings.HasPrefix(found, "npm:"+name+"@") {
			return nil, fmt.Errorf("pi's settings now have %s", found)
		}
		kept = append(kept, entry)
	}
	if len(kept) == len(entries) && !changed {
		return settings, nil
	}
	setOrDelete(root, "packages", kept, len(kept) > 0)
	return root.indented()
}

// pinnedSource is the entry of the package in settings that WithPiPackage changed: ""
// when it added one.
func pinnedSource(settings []byte, name string) (string, error) {
	root, err := parseOrEmpty(settings)
	if err != nil {
		return "", err
	}
	var entries []json.RawMessage
	if raw, ok := root.values["packages"]; ok {
		if err := json.Unmarshal(raw, &entries); err != nil {
			return "", err
		}
	}
	for _, entry := range entries {
		if source := piPackageSource(entry); strings.HasPrefix(strings.TrimSpace(source), "npm:"+name+"@") {
			return source, nil
		}
	}
	return "", nil
}

// WithOldDependency gives the dependency name in npm's package.json the version that
// it has in before, or none, and keeps what else changed since. added is the version
// that WithNpmPackage wrote; any other is an error.
func WithOldDependency(manifest, before []byte, name, added string) ([]byte, error) {
	root, err := parseOrEmpty(manifest)
	if err != nil {
		return nil, err
	}
	dependencies, err := parseOrEmpty(root.values["dependencies"])
	if err != nil {
		return nil, err
	}
	var old struct {
		Dependencies map[string]string `json:"dependencies"`
	}
	if len(before) > 0 {
		if err := json.Unmarshal(before, &old); err != nil {
			return nil, err
		}
	}
	switch now := dependencies.str(name); now {
	case old.Dependencies[name]:
		return manifest, nil
	case added:
		setOrDelete(dependencies, name, old.Dependencies[name], old.Dependencies[name] != "")
	default:
		return nil, fmt.Errorf("package.json now has %s %s", name, now)
	}
	root.set("dependencies", dependencies.encode())
	return root.indented()
}

// piPackageSource: an entry is a source, or an object that has one.
func piPackageSource(entry json.RawMessage) string {
	var source string
	if json.Unmarshal(entry, &source) == nil {
		return source
	}
	var object struct {
		Source string `json:"source"`
	}
	_ = json.Unmarshal(entry, &object)
	return object.Source
}

// WithNpmPackage returns npm's package.json and package-lock.json with the
// package name as staged has it, a package-lock.json where everything the package
// needs is inside its folder. Other packages stay as they are. A lock of nil is
// for a user who has none.
func WithNpmPackage(manifest, lock, staged []byte, name string) (newManifest, newLock []byte, err error) {
	folder := "node_modules/" + name
	var from struct {
		Packages map[string]json.RawMessage `json:"packages"`
	}
	if err := json.Unmarshal(staged, &from); err != nil {
		return nil, nil, err
	}
	var own struct {
		Version string `json:"version"`
	}
	if err := json.Unmarshal(from.Packages[folder], &own); err != nil || own.Version == "" {
		return nil, nil, fmt.Errorf("%s is not in the plan", name)
	}
	wanted := "^" + own.Version // as npm writes it

	root, err := parseOrEmpty(manifest)
	if err != nil {
		return nil, nil, fmt.Errorf("package.json of pi's packages: %w", err)
	}
	if err := root.setDependency(name, wanted); err != nil {
		return nil, nil, err
	}
	if newManifest, err = root.indented(); err != nil || lock == nil {
		return newManifest, nil, err
	}

	locked, err := parseOrderedJSON(lock)
	if err != nil {
		return nil, nil, fmt.Errorf("package-lock.json of pi's packages: %w", err)
	}
	packages, err := parseOrderedJSON(locked.values["packages"])
	if err != nil {
		return nil, nil, errors.New("package-lock.json of pi's packages is from an old npm; run npm install there once")
	}
	project, err := parseOrEmpty(packages.values[""])
	if err != nil {
		return nil, nil, err
	}
	if err := project.setDependency(name, wanted); err != nil {
		return nil, nil, err
	}
	packages.set("", project.encode())
	for _, path := range slices.Clone(packages.keys) {
		if path == folder || strings.HasPrefix(path, folder+"/") {
			packages.delete(path)
		}
	}
	for path, entry := range from.Packages {
		if path == folder || strings.HasPrefix(path, folder+"/") {
			packages.set(path, entry)
		} else if path != "" {
			return nil, nil, fmt.Errorf("the plan puts %s outside of %s", path, folder)
		}
	}
	slices.Sort(packages.keys)
	locked.set("packages", packages.encode())
	newLock, err = locked.indented()
	return newManifest, newLock, err
}

func (o *orderedJSON) setDependency(name, version string) error {
	dependencies, err := parseOrEmpty(o.values["dependencies"])
	if err != nil {
		return fmt.Errorf("dependencies of pi's packages: %w", err)
	}
	dependencies.setValue(name, version)
	o.set("dependencies", dependencies.encode())
	return nil
}

func (o *orderedJSON) indented() ([]byte, error) {
	var out bytes.Buffer
	if err := json.Indent(&out, o.encode(), "", "  "); err != nil {
		return nil, err
	}
	out.WriteByte('\n')
	return out.Bytes(), nil
}

// parseOrEmpty treats an empty file as pi does, as one without settings.
func parseOrEmpty(data []byte) (*orderedJSON, error) {
	if len(data) == 0 {
		return newOrderedJSON(), nil
	}
	return parseOrderedJSON(bytes.TrimPrefix(data, []byte("\xef\xbb\xbf")))
}
