package app

import "testing"

func TestTheVolumesOfMacOSItself(t *testing.T) {
	for path, want := range map[string]bool{"/": false, "/Users": false, "/private/tmp": false, "/dev": true, "/not/there": true} {
		if got := isOtherVolume(path); got != want {
			t.Errorf("%s: %v", path, got)
		}
	}
}
