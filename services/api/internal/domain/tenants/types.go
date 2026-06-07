// Package tenants exposes app-instance listing/detail endpoints and the shared
// tenant view shape consumed across domains (overview, billing, licenses, etc.).
package tenants

import "github.com/relay-digitals/relay-tenant-guard/services/api/internal/db"

// Fingerprint is the anti-clone identity block for a tenant.
type Fingerprint struct {
	Machine    string  `json:"machine" doc:"Registered machine ID"`
	RegDomain  string  `json:"regDomain" doc:"Registered domain"`
	RegIP      string  `json:"regIp" doc:"Registered IP"`
	CurDomain  string  `json:"curDomain" doc:"Current/actual domain"`
	CurIP      string  `json:"curIp" doc:"Current/actual IP"`
	CurMachine *string `json:"curMachine" doc:"Current machine ID (set only for clones)"`
}

// View is the canonical tenant (app instance) shape returned by the API.
// Field names mirror the console's data.js objects.
type Tenant struct {
	ID          string      `json:"id"`
	App         string      `json:"app"`
	PT          string      `json:"pt" doc:"Client legal name"`
	Client      string      `json:"client" doc:"Client short name"`
	ClientID    string      `json:"clientId"`
	City        string      `json:"city"`
	Env         string      `json:"env"`
	Domain      string      `json:"domain"`
	IP          string      `json:"ip"`
	Version     string      `json:"version"`
	Latest      string      `json:"latest"`
	Outdated    bool        `json:"outdated"`
	Status      string      `json:"status" enum:"online,degraded,offline,maintenance"`
	Maintenance bool        `json:"maintenance"`
	Uptime      float64     `json:"uptime"`
	LastBeat    string      `json:"lastBeat"`
	CPU         int32       `json:"cpu"`
	RAM         int32       `json:"ram"`
	Disk        int32       `json:"disk"`
	Users       int32       `json:"users"`
	RespMs      []int32     `json:"respMs" doc:"24-point response-time sparkline"`
	Plan        string      `json:"plan"`
	MRR         int64       `json:"mrr" doc:"Monthly recurring revenue, IDR integer"`
	Sub         string      `json:"sub" enum:"paid,late,overdue"`
	DueDays     int32       `json:"dueDays"`
	Integrity   string      `json:"integrity" enum:"ok,mismatch,clone"`
	License     string      `json:"license"`
	FP          Fingerprint `json:"fp"`
	Issued      string      `json:"issued"`
	Expires     string      `json:"expires"`
	Blocked     bool        `json:"blocked" doc:"License revoked/blocked by operator"`
}

// ToView maps a db.Tenant to the API View.
func ToView(t db.Tenant) Tenant {
	return Tenant{
		ID: t.ID, App: t.App, PT: t.ClientPT, Client: t.ClientShort, ClientID: t.ClientID,
		City: t.City, Env: t.Env, Domain: t.Domain, IP: t.IP, Version: t.Version, Latest: t.Latest,
		Outdated: t.Outdated, Status: t.Status, Maintenance: t.Maintenance, Uptime: t.Uptime,
		LastBeat: t.LastBeat, CPU: t.CPU, RAM: t.RAM, Disk: t.Disk, Users: t.Users, RespMs: t.RespMs,
		Plan: t.Plan, MRR: t.MRR, Sub: t.Sub, DueDays: t.DueDays, Integrity: t.Integrity, License: t.License,
		FP: Fingerprint{
			Machine: t.FpMachine, RegDomain: t.FpRegDomain, RegIP: t.FpRegIP,
			CurDomain: t.FpCurDomain, CurIP: t.FpCurIP, CurMachine: t.FpCurMachine,
		},
		Issued: t.Issued, Expires: t.Expires, Blocked: t.Blocked,
	}
}

// ToViews maps a slice of db.Tenant to Views (never nil).
func ToViews(ts []db.Tenant) []Tenant {
	out := make([]Tenant, 0, len(ts))
	for _, t := range ts {
		out = append(out, ToView(t))
	}
	return out
}
