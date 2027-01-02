package app

import (
	"fmt"
	"os"
	"runtime"
	"time"

	"pi-web/internal/pikeeper"
	"pi-web/internal/rpc"
	"pi-web/internal/workers"
)

// piAdopter takes pis over from their keeper, see server.TakeOverPis.
type piAdopter struct {
	keeper *pikeeper.Client
	sinks  func(sessionID string) rpc.WorkerSinks
}

func (a piAdopter) Adopt(pi pikeeper.Pi, copies map[int64]string, keeper workers.SteerKeeper) (workers.Adoption, error) {
	return rpc.AdoptPi(pi, a.sinks(pi.SessionID), copies, keeper)
}

func endKeepers(goos string) string {
	if goos == "darwin" {
		return "pkill -a -f 'pi-web-keeper-[^ ]* keep '"
	}
	return "systemctl --user stop 'pi-web-keeper-*'"
}

func (a piAdopter) End(id string) error { return a.keeper.End(id) }

var (
	listAgain  = 2 * time.Second
	listGiveUp = time.Minute
)

// takeOverPis asks the keeper which sessions run. While one is there that does not answer,
// no session gets a new pi: it could be the second one.
func takeOverPis(keeper *pikeeper.Client, holdStarts func() (release func()), takeOver func([]pikeeper.Pi)) {
	running, err := keeper.List()
	if err == nil {
		takeOver(running)
		return
	}
	fmt.Fprintf(os.Stderr, "sessions wait: %v\n", err)
	release := holdStarts()
	go func() {
		defer release()
		for deadline := time.Now().Add(listGiveUp); time.Now().Before(deadline); time.Sleep(listAgain) {
			if running, err = keeper.List(); err == nil {
				takeOver(running)
				return
			}
		}
		// A start asks the keeper too, and fails as long as it does not answer.
		fmt.Fprintf(os.Stderr, "sessions of the earlier pi-web are not shown: %v. To end them: %s\n", err, endKeepers(runtime.GOOS))
	}()
}
