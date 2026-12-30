package files

import (
	"errors"
	"os"
	"unsafe"

	"golang.org/x/sys/windows"
)

func openProjectEntryForMutation(parent *os.File, name string, expected os.FileInfo) (*os.File, error) {
	ntName, err := windows.NewNTUnicodeString(name)
	if err != nil {
		return nil, err
	}
	attrs := windows.OBJECT_ATTRIBUTES{
		RootDirectory: windows.Handle(parent.Fd()),
		ObjectName:    ntName,
		Attributes:    windows.OBJ_CASE_INSENSITIVE,
	}
	attrs.Length = uint32(unsafe.Sizeof(attrs))
	var handle windows.Handle
	err = windows.NtCreateFile(&handle, windows.DELETE|windows.FILE_READ_ATTRIBUTES|windows.SYNCHRONIZE,
		&attrs, &windows.IO_STATUS_BLOCK{}, nil, 0,
		windows.FILE_SHARE_READ|windows.FILE_SHARE_WRITE|windows.FILE_SHARE_DELETE,
		windows.FILE_OPEN, windows.FILE_OPEN_REPARSE_POINT|windows.FILE_SYNCHRONOUS_IO_NONALERT, 0, 0)
	if err != nil {
		return nil, err
	}
	file := os.NewFile(uintptr(handle), name)
	actual, err := file.Stat()
	if err != nil || !sameFileVersion(expected, actual) {
		file.Close()
		return nil, ErrFileChanged
	}
	return file, nil
}

func renameProjectEntry(parent *os.File, from, to string, info os.FileInfo) error {
	file, err := openProjectEntryForMutation(parent, from, info)
	if err != nil {
		return err
	}
	defer file.Close()
	name, err := windows.UTF16FromString(to)
	if err != nil {
		return err
	}
	name = name[:len(name)-1]
	// FILE_RENAME_INFORMATION has a trailing, variable-length UTF-16 name.
	// Leave ReplaceIfExists zero: the kernel must reject every collision.
	type renameInformation struct {
		ReplaceIfExists uint32
		RootDirectory   windows.Handle
		FileNameLength  uint32
		FileName        [1]uint16
	}
	var layout renameInformation
	length := unsafe.Offsetof(layout.FileName) + uintptr(2*len(name))
	buf := make([]byte, max(length, unsafe.Sizeof(layout)))
	data := (*renameInformation)(unsafe.Pointer(&buf[0]))
	data.RootDirectory = windows.Handle(parent.Fd())
	data.FileNameLength = uint32(2 * len(name))
	copy(unsafe.Slice(&data.FileName[0], len(name)), name)
	err = windows.NtSetInformationFile(windows.Handle(file.Fd()), &windows.IO_STATUS_BLOCK{}, &buf[0], uint32(len(buf)), windows.FileRenameInformation)
	if errors.Is(err, windows.STATUS_OBJECT_NAME_COLLISION) {
		return ErrEntryExists
	}
	return err
}

func removeProjectEntry(parent *os.File, name string, info os.FileInfo) error {
	file, err := openProjectEntryForMutation(parent, name, info)
	if err != nil {
		return err
	}
	deleteFile := byte(1)
	err = windows.NtSetInformationFile(windows.Handle(file.Fd()), &windows.IO_STATUS_BLOCK{}, &deleteFile, 1, windows.FileDispositionInformation)
	closeErr := file.Close()
	if errors.Is(err, windows.STATUS_DIRECTORY_NOT_EMPTY) {
		return ErrDirectoryNotEmpty
	}
	return errors.Join(err, closeErr)
}
