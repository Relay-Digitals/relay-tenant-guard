// Package db is a hand-written data-access layer (sqlc-compatible shape) over a
// pgx v5 pool. If the sqlc binary is available, `make sqlc` can regenerate the
// query methods; the models below mirror the migration schema.
package db

import "time"

// User mirrors the users table.
type User struct {
	ID           string
	Email        string
	Name         string
	Role         string
	PasswordHash string
	CreatedAt    time.Time
}

// GeoCity mirrors geo_cities.
type GeoCity struct {
	City string
	X    float64
	Y    float64
	Lat  float64
	Lng  float64
}

// Client mirrors clients (a PT).
type Client struct {
	ID    string
	PT    string
	Short string
	City  string
}

// Tenant mirrors a row in tenants (an app instance).
type Tenant struct {
	ID           string
	ClientID     string
	App          string
	City         string
	Env          string
	Domain       string
	IP           string
	Version      string
	Latest       string
	Outdated     bool
	Status       string
	Maintenance  bool
	Uptime       float64
	LastBeat     string
	CPU          int32
	RAM          int32
	Disk         int32
	Users        int32
	RespMs       []int32
	Plan         string
	MRR          int64
	Sub          string
	DueDays      int32
	Integrity    string
	License      string
	FpMachine    string
	FpRegDomain  string
	FpRegIP      string
	FpCurDomain  string
	FpCurIP      string
	FpCurMachine *string
	Issued       string
	Expires      string
	CreatedAt    time.Time
	Blocked      bool
	// joined from clients
	ClientPT    string
	ClientShort string
}

// Alert mirrors alerts.
type Alert struct {
	ID       string
	Type     string
	Severity string
	Inst     string
	PT       string
	Message  string
	RelTime  string
	SortKey  int32
	Acked    bool
}

// MaintenanceState mirrors maintenance_state.
type MaintenanceState struct {
	TenantID  string
	Enabled   bool
	Message   string
	UpdatedAt time.Time
}
