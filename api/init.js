const { neon } = require("@neondatabase/serverless");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.DATABASE_URL) return res.status(400).json({ error: "DATABASE_URL not set in Vercel env" });

  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`
      CREATE TABLE IF NOT EXISTS audit_snapshots (
        id BIGSERIAL PRIMARY KEY,
        engine VARCHAR(32) NOT NULL,
        title VARCHAR(160) NOT NULL,
        score INTEGER NOT NULL DEFAULT 100,
        payload JSONB NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_audit_snapshots_engine
      ON audit_snapshots (engine, created_at DESC)
    `;
    return res.status(200).json({ ok: true, message: "Neon table & index ready" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
