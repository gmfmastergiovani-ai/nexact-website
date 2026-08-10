CREATE TABLE idempotency_records (
  scope varchar(120) NOT NULL,
  key varchar(150) NOT NULL,
  request_hash char(64) NOT NULL,
  response_status smallint NOT NULL,
  response_body jsonb NOT NULL,
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY (scope, key)
);

CREATE INDEX idempotency_records_expires_at_idx
  ON idempotency_records (expires_at);
