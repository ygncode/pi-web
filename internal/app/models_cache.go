package app

import (
	"context"
	"encoding/json"
	"slices"
	"sync"
	"time"

	"pi-web/internal/rpc"
)

// Spawning `pi --mode rpc` to enumerate models takes seconds, but the list
// rarely changes. Cache it with a TTL and coalesce concurrent callers so each
// session-detail page load doesn't pay the subprocess cost.

const modelsCacheTTL = 5 * time.Minute

// A fetch can come back without some providers when pi is mid-update or an
// extension provider fails to register in that one subprocess. Serving that
// list would make those models disappear from the picker until the next
// fetch, so an incomplete list is not cached: the last good list keeps being
// served, and pi is asked again after this shorter delay. When pi then names
// the same providers again, the user really removed one, and the list is cached.
// An empty list is never sure: pi is asked twice, and again after this delay.
const modelsIncompleteRetry = 30 * time.Second

type modelsCacheEntry struct {
	data json.RawMessage
	at   time.Time
	// providers are the distinct providers in data, sorted.
	providers []string
}

type modelsCache struct {
	mu      sync.Mutex
	entry   *modelsCacheEntry
	pending chan struct{}
	pendErr error
	pendRes json.RawMessage
	// retryAt, when set, is when a list kept after an incomplete fetch may be
	// checked again (sooner than the TTL).
	retryAt time.Time
	// shorter holds the providers of the last answer rejected as incomplete.
	shorter []string
	// fetch enumerates models; tests replace it.
	fetch func(ctx context.Context) (json.RawMessage, error)
	now   func() time.Time
}

func fetchModelsFromPi(ctx context.Context) (json.RawMessage, error) {
	return rpc.OneShot(ctx, "get_available_models", nil)
}

var defaultModelsCache = &modelsCache{fetch: fetchModelsFromPi, now: time.Now}

// providersOf returns the distinct providers in a get_available_models
// payload, sorted, or nil when it cannot be parsed.
func providersOf(data json.RawMessage) []string {
	var payload struct {
		Models []struct {
			Provider string `json:"provider"`
		} `json:"models"`
	}
	if json.Unmarshal(data, &payload) != nil {
		return nil
	}
	providers := make([]string, 0, len(payload.Models))
	for _, m := range payload.Models {
		providers = append(providers, m.Provider)
	}
	slices.Sort(providers)
	return slices.Compact(providers)
}

// get returns the cached list while it is fresh. With force it always asks pi
// again (the model picker's refresh button), and asks a second time at once when
// the answer has fewer providers, so one refresh is enough after removing one.
func (c *modelsCache) get(ctx context.Context, force bool) (json.RawMessage, error) {
	c.mu.Lock()
	now := c.now()
	if !force && c.entry != nil && c.fresh(now) {
		data := c.entry.data
		c.mu.Unlock()
		return data, nil
	}
	if c.pending != nil {
		wait := c.pending
		c.mu.Unlock()
		select {
		case <-wait:
			c.mu.Lock()
			res, err := c.pendRes, c.pendErr
			c.mu.Unlock()
			return res, err
		case <-ctx.Done():
			return nil, ctx.Err()
		}
	}
	done := make(chan struct{})
	c.pending = done
	c.mu.Unlock()

	// Use a background context so a cancelled caller doesn't kill the shared
	// subprocess for everyone else; cap it ourselves.
	fetch := func() (json.RawMessage, error) {
		fetchCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return c.fetch(fetchCtx)
	}
	data, err := fetch()

	c.mu.Lock()
	nothingYet := c.entry == nil && len(providersOf(data)) == 0
	if err == nil && (nothingYet || force && c.incomplete(data)) {
		c.shorter = providersOf(data)
		c.mu.Unlock()
		data, err = fetch()
		c.mu.Lock()
	}
	now = c.now()
	switch {
	case err != nil:
		// Keep serving the last good list if there is one.
		if c.entry != nil {
			data, err = c.entry.data, nil
			c.retryAt = now.Add(modelsIncompleteRetry)
		}
	case c.incomplete(data):
		c.shorter = providersOf(data)
		data = c.entry.data
		c.retryAt = now.Add(modelsIncompleteRetry)
	default:
		c.entry = &modelsCacheEntry{data: data, at: now, providers: providersOf(data)}
		c.retryAt = time.Time{}
		if len(c.entry.providers) == 0 {
			c.retryAt = now.Add(modelsIncompleteRetry)
		}
		c.shorter = nil
	}
	c.pendRes, c.pendErr = data, err
	c.pending = nil
	close(done)   // signal waiters while still holding the lock so no new fetch
	c.mu.Unlock() // can race in and overwrite pendRes/pendErr before they read

	if err != nil {
		return nil, err
	}
	// Respect the caller's context if it was cancelled while we were fetching.
	if ctx.Err() != nil {
		return nil, ctx.Err()
	}
	return data, nil
}

// incomplete reports whether data has fewer providers than the cached list and
// pi has not given that same answer the time before. Call with mu held.
func (c *modelsCache) incomplete(data json.RawMessage) bool {
	if c.entry == nil {
		return false
	}
	providers := providersOf(data)
	return len(providers) < len(c.entry.providers) &&
		(len(providers) == 0 || !slices.Equal(providers, c.shorter))
}

// fresh reports whether the cached list can be served without asking pi. A
// list kept after an incomplete or failed fetch is checked again at retryAt;
// otherwise it expires after the TTL.
func (c *modelsCache) fresh(now time.Time) bool {
	if !c.retryAt.IsZero() {
		return now.Before(c.retryAt)
	}
	return now.Sub(c.entry.at) < modelsCacheTTL
}

func warmModelsCache() {
	go func() {
		_, _ = defaultModelsCache.get(context.Background(), false)
	}()
}
