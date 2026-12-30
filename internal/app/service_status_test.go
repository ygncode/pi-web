package app

import "testing"

func TestLaunchdListPID(t *testing.T) {
	const list = "{\n\t\"Label\" = \"com.pi-web\";\n\t\"LastExitStatus\" = 0;\n\t\"PID\" = 412;\n};\n"
	for _, tc := range []struct {
		list string
		want int
	}{
		{list, 412},
		{"{\n\t\"Label\" = \"com.pi-web\";\n};\n", 0},
		{"", 0},
	} {
		if got := launchdListPID(tc.list); got != tc.want {
			t.Errorf("launchdListPID(%q) = %v", tc.list, got)
		}
	}
}
