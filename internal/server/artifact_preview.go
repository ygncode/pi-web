package server

import (
	"io"
	"net/http"
)

// artifactPreviewPage asks the Artifacts panel for the file and becomes it.
const artifactPreviewPage = `<!doctype html><script>
addEventListener('message', (event) => {
  if (event.source !== parent) return;
  document.open();
  document.write(event.data);
  document.close();
}, { once: true });
parent.postMessage('pi-artifact-preview-ready', '*');
</script>`

// artifactPreviewPolicy lets the file run its own scripts and styles and load
// nothing. It is a header, so the file cannot run before it applies.
const artifactPreviewPolicy = "sandbox allow-scripts; frame-ancestors 'self'; default-src 'none'; " +
	"img-src data:; style-src 'unsafe-inline'; font-src data:; script-src 'unsafe-inline'; " +
	"form-action 'none'; base-uri 'none'"

// handleArtifactPreview serves the frame that shows an HTML or SVG file. It has
// no auth: it holds nothing, and a file that reloads itself sends no cookie.
func (s *Server) handleArtifactPreview(w http.ResponseWriter, _ *http.Request) {
	header := w.Header()
	header.Set("Content-Type", "text/html; charset=utf-8")
	header.Set("Cache-Control", "no-cache")
	header.Set("Content-Security-Policy", artifactPreviewPolicy)
	// Chromium: connect only here, for a file that reloads itself. Unlike the
	// policy above, this includes WebRTC and new tabs.
	header.Set("Connection-Allowlist", "(response-origin)")
	// Firefox: look up no host names of links.
	header.Set("X-DNS-Prefetch-Control", "off")
	header.Set("Referrer-Policy", "no-referrer")
	_, _ = io.WriteString(w, artifactPreviewPage)
}

// ArtifactPreview returns the preview frame's page and its policy, for the
// piremotecontrol website, which serves the same frame.
func ArtifactPreview() (page, policy string) {
	return artifactPreviewPage, artifactPreviewPolicy
}
