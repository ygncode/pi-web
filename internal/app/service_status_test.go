package app

import "testing"

func TestLaunchdListHasPID(t *testing.T) {
	const list = "{\n\t\"Label\" = \"com.pi-web\";\n\t\"LastExitStatus\" = 0;\n\t\"PID\" = 412;\n};\n"
	for _, tc := range []struct {
		list string
		pid  int
		want bool
	}{
		{list, 412, true},
		{list, 41, false},
		{"{\n\t\"Label\" = \"com.pi-web\";\n};\n", 412, false},
		{"", 412, false},
	} {
		if got := launchdListHasPID(tc.list, tc.pid); got != tc.want {
			t.Errorf("launchdListHasPID(%q, %d) = %v", tc.list, tc.pid, got)
		}
	}
}
