package db

import "testing"

func TestDecideIntegrity(t *testing.T) {
	const reg = "MACHINE-REGISTERED"

	cases := []struct {
		name       string
		registered string
		lastActual string
		reported   string
		want       string
	}{
		{"first beat matches registration", reg, "", reg, "ok"},
		{"steady state same machine", reg, reg, reg, "ok"},
		{"first beat from wrong machine is mismatch", reg, "", "OTHER-A", "mismatch"},
		{"repeated wrong machine stays mismatch", reg, "OTHER-A", "OTHER-A", "mismatch"},
		{
			name:       "second distinct machine on same key trips clone",
			registered: reg, lastActual: "OTHER-A", reported: "OTHER-B", want: "clone",
		},
		{
			name:       "registered machine reappears after mismatch returns ok",
			registered: reg, lastActual: "OTHER-A", reported: reg, want: "ok",
		},
		{
			name:       "clone detected even if one machine equals nothing prior but two diverge",
			registered: reg, lastActual: "OTHER-A", reported: "OTHER-A", want: "mismatch",
		},
		{"no machine id reported, never diverged => ok", reg, "", "", "ok"},
		{"no machine id reported but known divergence => mismatch", reg, "OTHER-A", "", "mismatch"},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			got := DecideIntegrity(c.registered, c.lastActual, c.reported)
			if got != c.want {
				t.Fatalf("DecideIntegrity(%q,%q,%q) = %q, want %q",
					c.registered, c.lastActual, c.reported, got, c.want)
			}
		})
	}
}

// TestCloneSequence walks the real-world progression a single agent key would
// produce: legitimate host, then a cloned host stealing the same key.
func TestCloneSequence(t *testing.T) {
	const reg = "VM-7596"

	// 1. Legit host boots and matches its registration.
	if g := DecideIntegrity(reg, "", reg); g != "ok" {
		t.Fatalf("legit boot: got %q", g)
	}
	// 2. Attacker copies the binary+key to a new VM; its first beat diverges.
	if g := DecideIntegrity(reg, reg, "VM-CLONE"); g != "mismatch" {
		t.Fatalf("first clone beat: got %q, want mismatch", g)
	}
	// 3. The original host beats again from yet another distinct id while the
	//    clone id is on record => two distinct non-registered machines => clone.
	if g := DecideIntegrity(reg, "VM-CLONE", "VM-OTHER"); g != "clone" {
		t.Fatalf("concurrent distinct machines: got %q, want clone", g)
	}
}
