// Package apisec holds the shared security requirement helper used by every
// domain handler. It is a leaf package (no domain imports) to avoid cycles.
package apisec

// Bearer returns the security requirement that flags an operation as requiring
// authentication. The auth middleware enforces it.
func Bearer() []map[string][]string {
	return []map[string][]string{{"bearerAuth": {}}}
}
