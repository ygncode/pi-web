package remote

import (
	"context"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

const websiteTestKey = "prc_abcdefghij012345_madeupmadeupmadeupmadeupmadeupmadeupmadeup1"

func connectedTo(t *testing.T, handler http.HandlerFunc) (configPath, address string) {
	t.Helper()
	website := httptest.NewServer(handler)
	t.Cleanup(website.Close)
	configPath = filepath.Join(t.TempDir(), "remote.json")
	if err := SaveConfig(configPath, Config{URL: website.URL, MachineID: "abcdefghij012345", Key: websiteTestKey}); err != nil {
		t.Fatal(err)
	}
	return configPath, website.URL
}

func TestWebsiteMachines(t *testing.T) {
	path, address := connectedTo(t, func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet || r.URL.String() != "/line/ui/machines" || r.Header.Get("Authorization") != "Bearer "+websiteTestKey || r.Header.Get("Origin") != "" {
			t.Errorf("asked %s %s", r.Method, r.URL)
		}
		_, _ = w.Write([]byte(`{"email":"a@b.c","machines":[{"name":"pirc\u001b[2J","state":"ready","this":true,"id":"x"},{"name":"mac","state":"<new>"}]}`))
	})
	got, list, err := WebsiteMachines(context.Background(), path)
	want := []WebsiteMachine{{Name: "pirc[2J", State: "ready", This: true}, {Name: "mac", State: "unknown"}}
	if err != nil || got != address || !reflect.DeepEqual(list, want) {
		t.Fatalf("%q %+v %v", got, list, err)
	}
}

func TestWebsiteMachinesWithoutAConnection(t *testing.T) {
	address, list, err := WebsiteMachines(context.Background(), filepath.Join(t.TempDir(), "remote.json"))
	if address != "" || list != nil || err != nil {
		t.Fatalf("%q %v %v", address, list, err)
	}
}

func TestWebsiteMachinesSaysWhyThereIsNoList(t *testing.T) {
	elsewhere := httptest.NewServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
		t.Error("the key followed a redirect")
	}))
	defer elsewhere.Close()
	for _, test := range []struct {
		status     int
		body, want string
	}{
		{http.StatusNotFound, "", "cannot list its machines yet"},
		{http.StatusUnauthorized, "", "does not accept this computer's key"},
		{http.StatusGone, "", "does not accept this computer's key"},
		{http.StatusConflict, "", "confirm the notice"},
		{http.StatusTooManyRequests, "", "hourly or daily limit"},
		{http.StatusFound, "", "could not answer"},
		{http.StatusInternalServerError, `{"error":"` + websiteTestKey + `"}`, "could not answer"},
		{http.StatusOK, "<html>", "could not be read"},
		{http.StatusOK, `{}`, "could not be read"},
		{http.StatusOK, `{"machines":[{"name":"` + strings.Repeat("a", maxWebsiteAnswer) + `"}]}`, "could not be read"},
	} {
		path, _ := connectedTo(t, func(w http.ResponseWriter, _ *http.Request) {
			w.Header().Set("Location", elsewhere.URL)
			w.WriteHeader(test.status)
			_, _ = w.Write([]byte(test.body))
		})
		_, list, err := WebsiteMachines(context.Background(), path)
		if err == nil || list != nil || !strings.Contains(err.Error(), test.want) || strings.Contains(err.Error(), "madeup") {
			t.Errorf("%d %.20q: %v %v", test.status, test.body, list, err)
		}
	}
}
