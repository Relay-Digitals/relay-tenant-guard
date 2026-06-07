package auth

import (
	"testing"
	"time"
)

func TestJWTRoundTrip(t *testing.T) {
	m := NewManager("test-secret-at-least-32-bytes-long!!", 15*time.Minute, 720*time.Hour)
	u := User{ID: "u1", Email: "reza@relay.id", Role: "Admin", Name: "Reza Pratama"}

	access, err := m.Issue(u, AccessToken)
	if err != nil {
		t.Fatalf("issue access: %v", err)
	}
	claims, err := m.Verify(access, AccessToken)
	if err != nil {
		t.Fatalf("verify access: %v", err)
	}
	if claims.UserID != u.ID || claims.Email != u.Email || claims.Role != u.Role || claims.Name != u.Name {
		t.Fatalf("claims mismatch: %+v", claims)
	}

	// An access token must not validate as a refresh token.
	if _, err := m.Verify(access, RefreshToken); err == nil {
		t.Fatal("access token should not verify as refresh")
	}

	refresh, err := m.Issue(u, RefreshToken)
	if err != nil {
		t.Fatalf("issue refresh: %v", err)
	}
	if _, err := m.Verify(refresh, RefreshToken); err != nil {
		t.Fatalf("verify refresh: %v", err)
	}

	// A token signed with a different secret must fail.
	other := NewManager("a-totally-different-secret-32bytes!!", time.Minute, time.Hour)
	if _, err := other.Verify(access, AccessToken); err == nil {
		t.Fatal("token verified under wrong secret")
	}
}

func TestPasswordHashing(t *testing.T) {
	hash, err := HashPassword("relay123")
	if err != nil {
		t.Fatalf("hash: %v", err)
	}
	if !CheckPassword(hash, "relay123") {
		t.Fatal("correct password rejected")
	}
	if CheckPassword(hash, "wrong") {
		t.Fatal("wrong password accepted")
	}
}
