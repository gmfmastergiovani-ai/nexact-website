CREATE TABLE auth_login_attempts (
  subject_hash char(64) PRIMARY KEY,
  attempts integer NOT NULL CHECK (attempts > 0),
  window_started_at timestamptz NOT NULL,
  blocked_until timestamptz,
  updated_at timestamptz NOT NULL
);

CREATE INDEX auth_login_attempts_blocked_until_idx
  ON auth_login_attempts (blocked_until)
  WHERE blocked_until IS NOT NULL;
