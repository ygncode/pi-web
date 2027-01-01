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
	n := len(providersOf(data))
	if n == 0 {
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
	c, calls := newTestModelsCache(clock, modelsPayload("a"), modelsPayload("a", "b"), modelsPayload("a"), modelsPayload("a", "b"))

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

	// One short answer to a forced fetch doesn't win: pi is asked again.
	got, err = c.get(context.Background(), true)
	if err != nil {
		t.Fatal(err)
	}
	if providersIn(t, got) != 2 {
		t.Fatalf("providers = %d after a partial forced fetch, want 2", providersIn(t, got))
	}
}

// Removing a provider (or replacing several with one) must reach the picker.
func TestModelsCacheAcceptsAShorterListPiRepeats(t *testing.T) {
	before := modelsPayload("deepseek", "openai-codex", "opencode-go")
	after := modelsPayload("claude-code")

	t.Run("on one refresh", func(t *testing.T) {
		clock := &fakeClock{t: time.Unix(0, 0)}
		c, calls := newTestModelsCache(clock, before, after, after)
		if _, err := c.get(context.Background(), false); err != nil {
			t.Fatal(err)
		}
		got, err := c.get(context.Background(), true)
		if err != nil || string(got) != string(after) || *calls != 3 {
			t.Fatalf("got %s, %v after %d fetches; want the shorter list after 3", got, err, *calls)
		}
	})

	t.Run("without a refresh, after the retry delay", func(t *testing.T) {
		clock := &fakeClock{t: time.Unix(0, 0)}
		c, _ := newTestModelsCache(clock, before, after, after)
		for i, want := range []json.RawMessage{before, before, after} {
			got, err := c.get(context.Background(), false)
			if err != nil || string(got) != string(want) {
				t.Fatalf("get %d = %s, %v; want %s", i, got, err, want)
			}
			clock.advance(modelsCacheTTL + time.Second)
		}
	})

	t.Run("but never an empty one", func(t *testing.T) {
		clock := &fakeClock{t: time.Unix(0, 0)}
		c, _ := newTestModelsCache(clock, before, modelsPayload(), modelsPayload())
		if _, err := c.get(context.Background(), false); err != nil {
			t.Fatal(err)
		}
		if got, err := c.get(context.Background(), true); err != nil || string(got) != string(before) {
			t.Fatalf("got %s, %v; want the last good list", got, err)
		}
	})
}

// pi can be asked before a provider of an extension is ready.
func TestModelsCacheAsksAgainWhenTheFirstListIsEmpty(t *testing.T) {
	clock := &fakeClock{t: time.Unix(0, 0)}
	empty, full := modelsPayload(), modelsPayload("claude-code")

	c, calls := newTestModelsCache(clock, empty, full)
	if got, err := c.get(context.Background(), false); err != nil || string(got) != string(full) || *calls != 2 {
		t.Fatalf("got %s, %v after %d fetches; want the list of the second", got, err, *calls)
	}

	c, calls = newTestModelsCache(clock, empty, empty, full)
	for range 2 {
		if got, err := c.get(context.Background(), false); err != nil || string(got) != string(empty) || *calls != 2 {
			t.Fatalf("got %s, %v after %d fetches; want the empty list after 2", got, err, *calls)
		}
	}
	clock.advance(modelsIncompleteRetry + time.Second)
	if got, err := c.get(context.Background(), false); err != nil || string(got) != string(full) {
		t.Fatalf("got %s, %v; want pi asked again after the retry delay", got, err)
	}
}
