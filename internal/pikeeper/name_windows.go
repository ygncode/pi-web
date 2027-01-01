package pikeeper

import "os"

// hasNoName: there is no keeper on Windows.
func hasNoName(*os.File) bool { return false }

func fileID(string) string { return "" }
