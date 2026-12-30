package server

import (
	"crypto/rand"
	"errors"
	"os"
	"path/filepath"
	"unsafe"

	"golang.org/x/sys/windows"
)

func createLocalCLIKeyFile(dir string) (*os.File, error) {
	user, err := windows.GetCurrentProcessToken().GetTokenUser()
	if err != nil {
		return nil, err
	}
	// File modes don't enforce privacy on Windows. Set a protected DACL at
	// creation so the key never inherits broader access from its directory.
	descriptor, err := windows.SecurityDescriptorFromString("D:P(A;;FA;;;" + user.User.Sid.String() + ")")
	if err != nil {
		return nil, err
	}
	var attrs windows.SecurityAttributes
	attrs.Length = uint32(unsafe.Sizeof(attrs))
	attrs.SecurityDescriptor = descriptor
	path := filepath.Join(dir, ".local-cli-"+rand.Text())
	name, err := windows.UTF16PtrFromString(path)
	if err != nil {
		return nil, err
	}
	fd, err := windows.CreateFile(name, windows.GENERIC_WRITE, 0, &attrs, windows.CREATE_NEW, windows.FILE_ATTRIBUTE_NORMAL, 0)
	if err != nil {
		return nil, err
	}
	f := os.NewFile(uintptr(fd), path)
	var flags uint32
	err = windows.GetVolumeInformationByHandle(fd, nil, 0, nil, nil, &flags, nil, 0)
	if err != nil || flags&windows.FILE_PERSISTENT_ACLS == 0 {
		f.Close()
		os.Remove(path)
		return nil, errors.New("cannot protect the private CLI key on this volume")
	}
	return f, nil
}
