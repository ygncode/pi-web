package app

import (
	"context"
	"encoding/json"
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
// served, and pi is asked again after this shorter delay.
const modelsIncompleteRetry = 30 * time.Second

type modelsCacheEntry struct {
	data json.RawMessage
	at   time.Time
	// providers is the number of distinct providers in data.
	providers int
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
	// fetch enumerates models; tests replace it.
	fetch func(ctx context.Context) (json.RawMessage, error)
	now   func() time.Time
}

func fetchModelsFromPi(ctx context.Context) (json.RawMessage, error) {
	return rpc.OneShot(ctx, "get_available_models", nil)
}

var defaultModelsCache = &modelsCache{fetch: fetchModelsFromPi, now: time.Now}

// countProviders returns the number of distinct providers in a
// get_available_models payload, or -1 when it cannot be parsed.
func countProviders(data json.RawMessage) int {
	var payload struct {
		Models []struct {
			Provider string `json:"provider"`
		} `json:"models"`
	}
	if json.Unmarshal(data, &payload) != nil {
		return -1
	}
	providers := make(map[string]bool)
	for _, m := range payload.Models {
		providers[m.Provider] = true
	}
	return len(providers)
}

// get returns the cached list while it is fresh. With force it always asks pi
// again (the model picker's refresh button); an incomplete answer still never
// replaces a fuller cached list.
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
	fetchCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	data, err := c.fetch(fetchCtx)
	cancel()

	c.mu.Lock()
	now = c.now()
	switch {
	case err != nil:
		// Keep serving the last good list if there is one.
		if c.entry != nil {
			data, err = c.entry.data, nil
			c.retryAt = now.Add(modelsIncompleteRetry)
		}
	case c.entry != nil && countProviders(data) < c.entry.providers:
		data = c.entry.data
		c.retryAt = now.Add(modelsIncompleteRetry)
	default:
		c.entry = &modelsCacheEntry{data: data, at: now, providers: countProviders(data)}
		c.retryAt = time.Time{}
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
