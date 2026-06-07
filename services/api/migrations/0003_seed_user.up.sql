-- Seed console user.  Login: reza@relay.id  /  password: relay123
-- (bcrypt hash precomputed with golang.org/x/crypto/bcrypt, DefaultCost)
INSERT INTO users (email, name, role, password_hash) VALUES
  ('reza@relay.id', 'Reza Pratama', 'IT Consultant · Admin',
   '$2a$10$wL8YBKRwG2NY760vaY4zKe/nt73XtuaTtHMS4O7lDatqo0M6N8kai')
ON CONFLICT (email) DO NOTHING;
