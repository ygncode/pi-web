package files

import (
	"os"
	"strings"

	"golang.org/x/sys/windows"
)

type editFileIdentity string

func inspectEditFile(file *os.File, _ os.FileInfo) (editFileIdentity, bool) {
	handle := windows.Handle(file.Fd())
	var info windows.ByHandleFileInformation
	if err := windows.GetFileInformationByHandle(handle, &info); err != nil || info.NumberOfLinks != 1 {
		return "", false
	}
	security, err := windows.GetSecurityInfo(handle, windows.SE_FILE_OBJECT,
		windows.OWNER_SECURITY_INFORMATION|windows.GROUP_SECURITY_INFORMATION|windows.DACL_SECURITY_INFORMATION)
	if err != nil {
		return "", false
	}
	// AI only says how the access list came about, not what it allows.
	identity := strings.Replace(security.String(), "D:AI(", "D:(", 1)
	return editFileIdentity(identity), identity != ""
}

func preserveEditFile(out *os.File, original editFileIdentity, mode os.FileMode) error {
	if err := out.Chmod(mode); err != nil {
		return err
	}
	if actual, ok := inspectEditFile(out, nil); !ok || actual != original {
		return ErrNotEditable
	}
	return nil
}
