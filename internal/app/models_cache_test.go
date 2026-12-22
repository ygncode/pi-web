package app

import (
	"context"
	"encoding/json"
	"errors"
	"testing"
	"time"
)

func modelsPayload(providers ...string) json.RawMessage {
	models := make([]map[string]string, 0, len(providers))
	for i, p := range providers {
		models = append(models, map[string]string{"provider": p, "id": p + "-model-" + string(rune('a'+i))})
	}
	data, _ := json.Marshal(map[string]any{"models": models})
	return data
}

type fakeClock struct{ t time.Time }

func (c *fakeClock) now() time.Time          { return c.t }
func (c *fakeClock) advance(d time.Duration) { c.t = c.t.Add(d) }

// newTestModelsCache returns a cache whose fetches return the queued results
// in order, plus a counter of how many fetches ran.
func newTestModelsCache(clock *fakeClock, results ...any) (*modelsCache, *int) {
	calls := 0
	c := &modelsCache{now: clock.now}
	c.fetch = func(context.Context) (json.RawMessage, error) {
		r := results[calls]
		calls++
		if err, ok := r.(error); ok {
			return nil, err
		}
		return r.(json.RawMessage), nil
	}
	return c, &calls
}

func providersIn(t *testing.T, data json.RawMessage) int {
	t.Helper()
	n := countProviders(data)
	if n < 0 {
		t.Fatalf("unparseable payload: %s", data)
	}
	return n
}

func TestModelsCacheServesFreshListWithoutRefetching(t *testing.T) {
	clock := &fakeClock{t: time.Unix(0, 0)}
	c, calls := newTestModelsCache(clock, modelsPayload("a", "b"))

	for i := 0; i < 3; i++ {
		if _, err := c.get(context.Background(), false); err != nil {
			t.Fatal(err)
		}
	}
	if *calls != 1 {
		t.Fatalf("fetches = %d, want 1 while the list is fresh", *calls)
	}
}

func TestModelsCacheKeepsFullerListWhenAFetchDropsProviders(t *testing.T) {
	clock := &fakeClock{t: time.Unix(0, 0)}
	full := modelsPayload("claude-code", "deepseek", "openai-codex", "xai")
	partial := modelsPayload("deepseek", "openai-codex", "xai")
	c, calls := newTestModelsCache(clock, full, partial, full)

	if _, err := c.get(context.Background(), false); err != nil {
		t.Fatal(err)
	}
	clock.advance(modelsCacheTTL + time.Second)

	got, err := c.get(context.Background(), false)
	if err != nil {
		t.Fatal(err)
	}
	if n := providersIn(t, got); n != 4 {
		t.Fatalf("served %d providers after a partial fetch, want the last good 4", n)
	}

	// Within the retry delay the kept list is served without asking pi again.
	if _, err := c.get(context.Background(), false); err != nil {
		t.Fatal(err)
	}
	if *calls != 2 {
		t.Fatalf("fetches = %d, want 2 before the retry delay passes", *calls)
	}

	// After the retry delay pi is asked again, well before the full TTL.
	clock.advance(modelsIncompleteRetry + time.Second)
	got, err = c.get(context.Background(), false)
	if err != nil {
		t.Fatal(err)
	}
	if *calls != 3 || providersIn(t, got) != 4 {
		t.Fatalf("fetches = %d, providers = %d; want a retry that restores 4", *calls, providersIn(t, got))
	}
}

func TestModelsCacheKeepsLastListWhenAFetchFails(t *testing.T) {
	clock := &fakeClock{t: time.Unix(0, 0)}
	c, _ := newTestModelsCache(clock, modelsPayload("a", "b"), errors.New("pi exited"))

	if _, err := c.get(context.Background(), false); err != nil {
		t.Fatal(err)
	}
	clock.advance(modelsCacheTTL + time.Second)

	got, err := c.get(context.Background(), false)
	if err != nil {
		t.Fatalf("err = %v, want the last good list", err)
	}
	if n := providersIn(t, got); n != 2 {
		t.Fatalf("providers = %d, want 2", n)
	}
}

func TestModelsCacheReturnsErrorWithNothingCached(t *testing.T) {
	clock := &fakeClock{t: time.Unix(0, 0)}
	c, _ := newTestModelsCache(clock, errors.New("pi not found"))

	if _, err := c.get(context.Background(), false); err == nil {
		t.Fatal("want an error when the first fetch fails")
	}
}

func TestModelsCacheRefreshFetchesAgainAndAcceptsNewProviders(t *testing.T) {
	clock := &fakeClock{t: time.Unix(0, 0)}
	c, calls := newTestModelsCache(clock, modelsPayload("a"), modelsPayload("a", "b"), modelsPayload("a"))

	if _, err := c.get(context.Background(), false); err != nil {
		t.Fatal(err)
	}
	got, err := c.get(context.Background(), true)
	if err != nil {
		t.Fatal(err)
	}
	if *calls != 2 || providersIn(t, got) != 2 {
		t.Fatalf("fetches = %d, providers = %d; want a forced fetch adding the new provider", *calls, providersIn(t, got))
	}

	// A forced fetch that comes back with fewer providers still doesn't win.
	got, err = c.get(context.Background(), true)
	if err != nil {
		t.Fatal(err)
	}
	if providersIn(t, got) != 2 {
		t.Fatalf("providers = %d after a partial forced fetch, want 2", providersIn(t, got))
	}
}
