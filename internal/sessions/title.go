package sessions

import "encoding/json"

// TitleInputs is the subset of a session's state the auto-titler needs to
// decide whether (and how) to generate a title.
type TitleInputs struct {
	// FirstUserText is the raw text of the first user message (used for
	// title-once mode).
	FirstUserText string
	// LastUserText is the raw text of the most recent user message (used for
	// each-turn mode, where the title tracks the current focus).
	LastUserText string
	// CurrentName is the latest explicit display name (session_info or header),
	// or "" when the session has never been explicitly named.
	CurrentName string
	// HasExplicitName reports whether a session_info or header name is present.
	// A session whose name is only derived from the first message / filename has
	// no explicit name.
	HasExplicitName bool
	// AutoTitled reports whether the current name was written by pi-web's
	// auto-titler (marked session_info), as opposed to a user rename or header
	// name. Lets titling survive restarts without clobbering user-set names.
	AutoTitled bool
	// UserMsgCount is the number of user messages seen, used to detect new turns
	// for re-titling.
	UserMsgCount int
	// TitledUserMsgCount is how many of them came before the last auto-title, so
	// that a restart does not title the same message again.
	TitledUserMsgCount int
}

// ReadTitleInputs scans a session JSONL file for the auto-titler's inputs. It
// mirrors ParseSummary's name precedence (session_info over header) but only
// collects what titling needs.
func ReadTitleInputs(path string) (TitleInputs, error) {
	inputs, _, err := parsedTitles{}.update(path)
	return inputs, err
}

// parsedTitles is a plain value, like parsedSummary.
type parsedTitles struct {
	read readPart

	inputs                      TitleInputs
	headerName, sessionInfoName string
	sessionInfoAuto             bool
}

// update reads what is new in the file, or all of it when it was replaced.
func (known parsedTitles) update(path string) (TitleInputs, parsedTitles, error) {
	next, latest := known, known
	read, ok, err := readNewLines(path, known.read, func(line []byte, isWhole bool) {
		latest.add(line)
		if isWhole {
			next = latest
		}
	})
	if err != nil {
		return TitleInputs{}, parsedTitles{}, err
	}
	if !ok {
		return parsedTitles{}.update(path)
	}
	next.read = read

	out := latest.inputs
	switch {
	case latest.sessionInfoName != "":
		out.CurrentName = latest.sessionInfoName
		out.HasExplicitName = true
		out.AutoTitled = latest.sessionInfoAuto
	case latest.headerName != "":
		out.CurrentName = latest.headerName
		out.HasExplicitName = true
	}
	return out, next, nil
}

func (p *parsedTitles) add(line []byte) {
	var raw summaryLine
	if err := json.Unmarshal(line, &raw); err != nil {
		return
	}
	switch raw.Type {
	case "session":
		if raw.Name != "" {
			p.headerName = raw.Name
		}
	case "session_info":
		if raw.Name != "" {
			p.sessionInfoName = raw.Name
			p.sessionInfoAuto = raw.AutoTitle
			if raw.AutoTitle {
				p.inputs.TitledUserMsgCount = p.inputs.UserMsgCount
			}
		}
	case "message":
		if raw.Message == nil || raw.Message.Role != "user" {
			return
		}
		p.inputs.UserMsgCount++
		text := withoutSenderMark(extractRawText(raw.Message.Content))
		if p.inputs.FirstUserText == "" {
			p.inputs.FirstUserText = text
		}
		if text != "" {
			p.inputs.LastUserText = text
		}
	}
}
