package chat

import "testing"

func TestCompactCommand(t *testing.T) {
	for _, tc := range []struct {
		message          string
		wantInstructions string
		wantOK           bool
	}{
		{message: "/compact", wantOK: true},
		{message: "  /compact  ", wantOK: true},
		{message: "/compact keep the API decisions", wantInstructions: "keep the API decisions", wantOK: true},
		{message: "/compact   padded  ", wantInstructions: "padded", wantOK: true},
		{message: "/compact\nfocus on the tests\nand the plan", wantInstructions: "focus on the tests\nand the plan", wantOK: true},
		{message: "/compact\tfocus", wantInstructions: "focus", wantOK: true},
		{message: "/compactor"},
		{message: "/compact-all"},
		{message: "/compact:now"},
		{message: "/Compact"},
		{message: "please /compact"},
		{message: "/ compact"},
		{message: "//compact"},
		{message: "/skill:compact"},
		{message: ""},
	} {
		t.Run(tc.message, func(t *testing.T) {
			instructions, ok := CompactCommand(tc.message)
			if ok != tc.wantOK || instructions != tc.wantInstructions {
				t.Fatalf("CompactCommand(%q) = (%q, %v), want (%q, %v)", tc.message, instructions, ok, tc.wantInstructions, tc.wantOK)
			}
		})
	}
}
