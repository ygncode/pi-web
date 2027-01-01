// Stands in for pi-web (svc) and its keeper: who may list Documents, before and after the one that started it is gone.
package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"time"
)

// look answers every request file "ask-N" in dir with "said-N".
func look(dir, folder string) {
	for {
		asked, _ := filepath.Glob(dir + "/ask-*")
		for _, ask := range asked {
			os.Remove(ask)
			out, err := exec.Command("/usr/bin/perl", "-e", "alarm 10; exec @ARGV", "/bin/ls", folder).CombinedOutput()
			said := filepath.Join(dir, "said-"+filepath.Base(ask)[4:])
			os.WriteFile(said+".new", []byte(fmt.Sprintf("%v | %.90q", err, out)), 0o644)
			os.Rename(said+".new", said)
		}
		time.Sleep(100 * time.Millisecond)
	}
}

func main() {
	role, dir, folder := os.Args[1], os.Args[2], os.Args[3]
	os.WriteFile(dir+"/"+role+".pid", []byte(fmt.Sprint(os.Getpid())), 0o644)
	if role == "svc" {
		if _, err := os.Stat(dir + "/keeper.pid"); err != nil { // as launchKeeper: a name of its own, deleted at once
			self, _ := os.Executable()
			own := dir + "/pi-web-keeper-X"
			data, _ := os.ReadFile(self)
			os.WriteFile(own, data, 0o755)
			os.MkdirAll(dir+"/k", 0o755)
			cmd := exec.Command(own, "keeper", dir, folder)
			cmd.Dir, cmd.SysProcAttr = "/", &syscall.SysProcAttr{Setsid: true}
			if err := cmd.Start(); err != nil {
				panic(err)
			}
			time.Sleep(time.Second)
			if os.Getenv("KEEP_FILE") == "" {
				os.Remove(own)
			}
		}
		look(dir+"/s", folder)
	}
	look(dir+"/k", folder)
}
