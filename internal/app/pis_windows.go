package app

import (
	"context"
	"net"
)

// servePis: there is no keeper on Windows, see keepPis.
func servePis(context.Context, net.Listener, string, func() bool) {}
