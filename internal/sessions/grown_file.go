package sessions

import (
	"bufio"
	"bytes"
	"hash/maphash"
	"io"
	"os"
)

var readPartSeed = maphash.MakeSeed()

// readPart is what was read of a file before: its first `size` bytes, up to the end
// of a line, and their hash.
type readPart struct {
	size int64
	hash maphash.Hash
}

// readNewLines reads the lines that were added to path since `known`. It returns
// ok=false, without calling onLine, when the file does not begin with the known part
// any more: it was replaced, rewritten or shortened. The known part is compared in
// full, so an old message can never survive a change; that costs little next to
// parsing it.
//
// onLine gets each line without surrounding space, valid until it returns. The last
// line of a file may still be written: isWhole is false when it has no line end yet, and
// it is not part of what counts as read.
func readNewLines(path string, known readPart, onLine func(line []byte, isWhole bool)) (read readPart, ok bool, err error) {
	f, err := os.Open(path)
	if err != nil {
		return readPart{}, false, err
	}
	defer f.Close()

	read.hash.SetSeed(readPartSeed)
	if known.size > 0 {
		n, err := io.CopyBuffer(&read.hash, io.LimitReader(f, known.size), make([]byte, 1<<20))
		if err != nil {
			return readPart{}, false, err
		}
		if n != known.size || read.hash.Sum64() != known.hash.Sum64() {
			return readPart{}, false, nil
		}
		read.size = known.size
	}

	scanner := bufio.NewScanner(f)
	scanner.Buffer(make([]byte, scanInitialBufferBytes), maxScanLineBytes)
	scanner.Split(func(data []byte, atEOF bool) (int, []byte, error) {
		if end := bytes.IndexByte(data, '\n'); end >= 0 {
			return end + 1, data[:end+1], nil
		}
		if atEOF && len(data) > 0 {
			return len(data), data, nil
		}
		return 0, nil, nil
	})
	for scanner.Scan() {
		line := scanner.Bytes()
		isWhole := line[len(line)-1] == '\n'
		if isWhole {
			read.size += int64(len(line))
			read.hash.Write(line)
		}
		if line = bytes.TrimSpace(line); len(line) > 0 {
			onLine(line, isWhole)
		}
	}
	return read, true, scanner.Err()
}
