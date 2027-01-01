package pikeeper

import (
	"errors"
	"io"
	"os"
	"sync/atomic"
)

// record has the lines of one pi. They hold the user's text, so the file has no name: no
// path leads to it, and it is gone with the keeper, also after a crash.
type record struct {
	dir string
	all *atomic.Int64 // bytes of all records
	// last is the newest number given out, dropped the newest that pi-web needs no more.
	last, dropped uint64
	file          *os.File
	starts        []int64 // where each line begins, from dropped + 1 on
	size          int64
	// isBroken: lines after dropped are missing, so there are none. pi-web notices it by
	// the numbers.
	isBroken bool
}

func (r *record) add(line *Line) []byte {
	r.last++
	line.Number = r.last
	encoded := encode(fromKeeper{Line: line})
	if r.isBroken {
		return encoded
	}
	if r.file == nil {
		file, err := unnamedFile(r.dir)
		if err != nil {
			r.lose()
			return encoded
		}
		r.file = file
	}
	if length := int64(len(encoded)); r.size+length > maxRecorded || r.all.Load()+length > maxRecordedAll {
		r.lose()
	} else if _, err := r.file.WriteAt(encoded, r.size); err != nil {
		r.lose()
	} else {
		r.starts = append(r.starts, r.size)
		r.setSize(r.size + int64(len(encoded)))
	}
	return encoded
}

func (r *record) lose() {
	r.isBroken = true
	r.clear()
}

func (r *record) clear() {
	if r.file != nil {
		r.file.Close()
	}
	r.file, r.starts = nil, nil
	r.setSize(0)
}

func (r *record) setSize(size int64) {
	r.all.Add(size - r.size)
	r.size = size
}

func (r *record) drop(number uint64) {
	number = min(number, r.last)
	if number <= r.dropped {
		return
	}
	gone := number - r.dropped
	r.dropped = number
	if number == r.last {
		r.isBroken = false
		r.clear()
		return
	}
	if r.isBroken {
		return
	}
	// What is left is short: pi-web drops them when pi has nothing to do.
	from := r.starts[gone]
	file, err := unnamedFile(r.dir)
	if err == nil {
		_, err = io.Copy(file, io.NewSectionReader(r.file, from, r.size-from))
	}
	if err != nil {
		if file != nil {
			file.Close()
		}
		r.lose()
		return
	}
	r.file.Close()
	starts := r.starts[gone:]
	for i := range starts {
		starts[i] -= from
	}
	r.file, r.starts = file, starts
	r.setSize(r.size - from)
}

func (r *record) handover() Handover {
	return Handover{First: r.dropped + 1, Last: r.last, Lines: len(r.starts), AreLost: r.isBroken}
}

func unnamedFile(dir string) (*os.File, error) {
	if file := openWithoutName(dir); file != nil {
		return file, nil
	}
	file, err := os.CreateTemp(dir, "lines-") // mode 0600
	if err != nil {
		return nil, err
	}
	err = os.Remove(file.Name())
	if err == nil && !hasNoName(file) {
		err = errors.New("this file system gives an open file another name")
	}
	if err != nil {
		return nil, errors.Join(err, file.Close())
	}
	return file, nil
}
