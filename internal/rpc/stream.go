package rpc

type StreamPreview struct {
	Content string `json:"content"`
	Done    bool   `json:"done"`
}

type StreamEventSink func(StreamPreview)

type assistantMessageEvent struct {
	Type    string `json:"type"`
	Delta   string `json:"delta"`
	Content string `json:"content"`
}

type streamPreviewAccumulator struct {
	content string
	active  bool
	// lacksStart: the beginning of the current text is not known, so it is not shown
	// before its end, which has all of it.
	lacksStart bool
}

func (a *streamPreviewAccumulator) handleAssistantEvent(event assistantMessageEvent) (StreamPreview, bool) {
	switch event.Type {
	case "text_start":
		a.lacksStart = false
		return StreamPreview{}, false
	case "text_delta":
		if a.lacksStart {
			return StreamPreview{}, false
		}
		a.content += event.Delta
		a.active = true
		return StreamPreview{Content: a.content}, true
	case "text_end":
		a.lacksStart = false
		if event.Content != "" {
			a.content = event.Content
		}
		if a.content == "" && !a.active {
			return StreamPreview{}, false
		}
		a.active = false
		preview := StreamPreview{Content: a.content, Done: true}
		a.content = ""
		return preview, true
	default:
		return StreamPreview{}, false
	}
}

func (a *streamPreviewAccumulator) complete() (StreamPreview, bool) {
	a.lacksStart = false
	if a.content == "" && !a.active {
		return StreamPreview{}, false
	}
	preview := StreamPreview{Content: a.content, Done: true}
	a.content = ""
	a.active = false
	return preview, true
}
