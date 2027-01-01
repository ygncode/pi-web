package telegram

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

// Made up, as every token in the tests.
const testToken = "123456789:AAtest_token-for_the_fake_server_only0"

func clientFor(t *testing.T, handler http.HandlerFunc) *Client {
	t.Helper()
	srv := httptest.NewServer(handler)
	t.Cleanup(srv.Close)
	client, err := NewClient(srv.URL, testToken)
	if err != nil {
		t.Fatal(err)
	}
	return client
}

func TestTheTokenGoesOnlyToTelegramOrThisComputer(t *testing.T) {
	for api, isAllowed := range map[string]bool{
		"": true, DefaultAPI: true, "http://127.0.0.1:8081": true, "http://[::1]:8081": true,
		"https://api.telegram.org.example.com": false, "http://api.telegram.org": false,
		"http://192.168.1.2:8081": false, "http://localhost.example.com": false, "http://localhost:1": false,
		"http://127.0.0.1@example.com": false, "http://127.0.0.1:1/x": false, "file:///etc": false,
	} {
		if _, err := NewClient(api, testToken); (err == nil) != isAllowed {
			t.Errorf("%q: %v", api, err)
		}
	}
	for _, token := range []string{"", "abc", "123456789:short", testToken + "/../x", testToken + "\n", "x" + testToken} {
		if _, err := NewClient("", token); err == nil {
			t.Errorf("%q passes as a token", token)
		}
	}
}

func TestNoErrorHasTheToken(t *testing.T) {
	gone := httptest.NewServer(http.NotFoundHandler())
	unreachable, err := NewClient(gone.URL, testToken)
	if err != nil {
		t.Fatal(err)
	}
	gone.Close()
	answer := func(code int, body string) *Client {
		return clientFor(t, func(w http.ResponseWriter, _ *http.Request) {
			w.WriteHeader(code)
			fmt.Fprint(w, body)
		})
	}
	elsewhere := clientFor(t, func(w http.ResponseWriter, r *http.Request) {
		if strings.HasPrefix(r.URL.Path, "/stolen") {
			t.Error("followed a redirect")
		}
		http.Redirect(w, r, "/stolen"+r.URL.Path, http.StatusTemporaryRedirect)
	})
	cutOff := clientFor(t, func(w http.ResponseWriter, _ *http.Request) { panic(http.ErrAbortHandler) })
	for name, tc := range map[string]struct {
		client *Client
		want   error
	}{
		"not reachable": {unreachable, nil},
		"redirect":      {elsewhere, nil},
		"cut off":       {cutOff, nil},
		"sign-in page":  {answer(200, "<html>"), nil},
		"own error":     {answer(500, `{"ok":false}`), nil},
		"refused":       {answer(400, `{"ok":false,"description":"bad /bot`+testToken+`/x"}`), ErrRefused},
		"blocked":       {answer(403, `{"ok":false,"description":"bot was blocked by the user"}`), ErrRefused},
		"bad token":     {answer(401, `{"ok":false,"description":"Unauthorized"}`), ErrToken},
		"conflict":      {answer(409, `{"ok":false,"description":"Conflict"}`), ErrConflict},
		"too many":      {answer(429, `{"ok":false,"parameters":{"retry_after":7}}`), WaitError{7 * time.Second}},
	} {
		err := tc.client.Send(context.Background(), 1, "hello")
		if err == nil || strings.Contains(err.Error(), testToken) || strings.Contains(err.Error(), "AAtest") {
			t.Errorf("%s: %v", name, err)
		}
		if tc.want != nil && !errors.Is(err, tc.want) {
			t.Errorf("%s: %v, want %v", name, err, tc.want)
		}
	}
}

func TestSendLeavesTheTokenAndPreviewsOut(t *testing.T) {
	var body string
	client := clientFor(t, func(w http.ResponseWriter, r *http.Request) {
		data, _ := io.ReadAll(r.Body)
		body = string(data)
		fmt.Fprint(w, `{"ok":true,"result":{}}`)
	})
	if err := client.Send(context.Background(), 5, "it is "+testToken+", see https://example.com"); err != nil {
		t.Fatal(err)
	}
	if strings.Contains(body, testToken) || !strings.Contains(body, "it is [token]") || !strings.Contains(body, `"link_preview_options":{"is_disabled":true}`) {
		t.Fatal(body)
	}
}

func TestSplit(t *testing.T) {
	for name, tc := range map[string]struct {
		text string
		want []int // the lengths
	}{
		"empty":   {" \n ", nil},
		"short":   {"hello", []int{5}},
		"exact":   {strings.Repeat("a", 4096), []int{4096}},
		"no gaps": {strings.Repeat("a", 5000), []int{4096, 904}},
		"lines":   {strings.Repeat("a", 4000) + "\n" + strings.Repeat("b", 200), []int{4000, 200}},
		"words":   {strings.Repeat("a", 4000) + " " + strings.Repeat("b", 200), []int{4000, 201}},
		// Each counts as two for Telegram.
		"emoji":    {strings.Repeat("😀", 2049), []int{4096, 2}},
		"too long": {strings.Repeat("a", 100_000), []int{4096, 4096, 4096}},
		"spaces":   {"a" + strings.Repeat(" ", 9000) + "b", []int{1, 809}},
		"broken":   {strings.Repeat("\xff", 4097), []int{4096, 1}},
	} {
		var got []int
		for _, message := range Split(tc.text, 3, "… cut") {
			got = append(got, length(message))
		}
		if fmt.Sprint(got) != fmt.Sprint(tc.want) {
			t.Errorf("%s: %v, want %v", name, got, tc.want)
		}
	}
	parts := Split(strings.Repeat("a", 100_000), 3, "… cut")
	if !strings.HasSuffix(parts[2], "a\n\n… cut") {
		t.Errorf("does not say that there is more: %q", parts[2][4000:])
	}
}
