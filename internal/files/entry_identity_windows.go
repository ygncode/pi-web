package files

import (
	"fmt"
	"os"

	"golang.org/x/sys/windows"
)

// entryIdentity stays the same when the entry is renamed, and differs for
// another file in its place. The time of creation would not do: Windows can give
// a new file the one of the file that had its name before.
func entryIdentity(parent *os.Root, name string, info os.FileInfo) string {
	file, err := parent.Open(name)
	if err != nil {
		return ""
	}
	defer file.Close()
	opened, err := file.Stat()
	if err != nil || !os.SameFile(info, opened) {
		return ""
	}
	var data windows.ByHandleFileInformation
	if err := windows.GetFileInformationByHandle(windows.Handle(file.Fd()), &data); err != nil {
		return ""
	}
	return fmt.Sprintf("%d:%d:%d", data.VolumeSerialNumber, data.FileIndexHigh, data.FileIndexLow)
}
