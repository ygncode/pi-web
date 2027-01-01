package terminal

import (
	"slices"
	"time"

	"pi-web/internal/boottime"
)

// keeperClock measures how long a shell of the website may still run. No single clock will
// do: a Go timer stands still while a Linux computer sleeps, and anybody can set the wall
// clock. boot counts sleep too and cannot be set.
type keeperClock struct {
	boot func() time.Duration
	wall func() time.Time
}

var realClock = keeperClock{boot: boottime.Now, wall: time.Now}

// deadline has passed as soon as one of the two clocks says so.
type deadline struct {
	boot time.Duration
	wall time.Time
}

func (c keeperClock) in(left time.Duration) deadline {
	return deadline{boot: c.boot() + left, wall: c.wall().Round(0).Add(left)}
}

// hasPassed compares all of them with one look at each clock: the computer can sleep
// between two, and what was looked at before would count as still ahead. boot is last,
// because nobody can set it.
func (c keeperClock) hasPassed(deadlines ...deadline) bool {
	wall := c.wall().Round(0)
	boot := c.boot()
	return slices.ContainsFunc(deadlines, func(d deadline) bool { return boot >= d.boot || !wall.Before(d.wall) })
}
