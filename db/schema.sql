CREATE TABLE IF NOT EXISTS audit_snapshots (
  id BIGSERIAL PRIMARY KEY,
  engine VARCHAR(32) NOT NULL,
  title VARCHAR(160) NOT NULL,
  score INTEGER NOT NULL DEFAULT 100,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_snapshots_engine
  ON audit_snapshots (engine, created_at DESC);
