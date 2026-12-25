package machines

import "testing"

func TestNormalizeURL(t *testing.T) {
	for raw, want := range map[string]string{
		"https://pirc.tail1.ts.net:31415":   "https://pirc.tail1.ts.net:31415",
		" https://PIRC.Tail1.ts.net./ ":     "https://pirc.tail1.ts.net",
		"https://pirc.tail1.ts.net:443":     "https://pirc.tail1.ts.net",
		"":                                  "",
		"pirc.tail1.ts.net":                 "",
		"http://pirc.tail1.ts.net":          "",
		"https://ts.net":                    "",
		"https://.ts.net":                   "",
		"https://evilts.net":                "",
		"https://pirc.ts.net.evil.com":      "",
		"https://evil.com/pirc.ts.net":      "",
		"https://evil.com#.ts.net":          "",
		"https://evil.com\\.ts.net":         "",
		"https://user:pw@pirc.tail1.ts.net": "",
		"https://pirc.tail1.ts.net/m/other": "",
		"https://pirc.tail1.ts.net?token=x": "",
		"https://pirc.tail1.ts.net:0":       "",
		"https://pirc.tail1.ts.net:99999":   "",
		"http://127.0.0.1:31500":            "",
		"https://127.0.0.1:31500":           "",
	} {
		got, err := NormalizeURL(raw)
		if got != want || (err == nil) != (want != "") {
			t.Errorf("NormalizeURL(%q) = %q, %v; want %q", raw, got, err, want)
		}
	}
}

func TestNormalizeURLAllowsLoopbackOnlyForTests(t *testing.T) {
	t.Setenv(AllowLoopbackEnv, "1")
	for raw, want := range map[string]string{
		"http://127.0.0.1:31500/":   "http://127.0.0.1:31500",
		"https://pirc.tail1.ts.net": "https://pirc.tail1.ts.net",
		"http://localhost:31500":    "",
		"http://pirc.tail1.ts.net":  "",
		"http://10.0.0.1:31500":     "",
	} {
		if got, _ := NormalizeURL(raw); got != want {
			t.Errorf("NormalizeURL(%q) = %q, want %q", raw, got, want)
		}
	}
}
