const { neon } = require("@neondatabase/serverless");

module.exports = async (req, res) => {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({ ok: false, error: "DATABASE_URL not configured" });
  }
  const sql = neon(process.env.DATABASE_URL);

  try {
    if (req.method === "GET") {
      const engine = (req.query && req.query.engine) || "";
      const rows = engine && engine !== "all"
        ? await sql`SELECT id, engine, title, score, payload, created_at FROM audit_snapshots WHERE engine = ${engine} ORDER BY created_at DESC LIMIT 50`
        : await sql`SELECT id, engine, title, score, payload, created_at FROM audit_snapshots ORDER BY created_at DESC LIMIT 50`;
      return res.status(200).json({ ok: true, rows });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const engine = String(body.engine || "patch").slice(0, 32);
      const title = String(body.title || "Untitled Audit").slice(0, 160);
      const score = Number.isFinite(Number(body.score)) ? Math.max(0, Math.min(100, Number(body.score))) : 100;
      const payload = body.payload || {};

      const inserted = await sql`
        INSERT INTO audit_snapshots (engine, title, score, payload)
        VALUES (${engine}, ${title}, ${score}, ${JSON.stringify(payload)}::jsonb)
        RETURNING id, engine, title, score, payload, created_at
      `;
      return res.status(201).json({ ok: true, row: inserted[0] });
    }

    if (req.method === "DELETE") {
      const id = Number((req.query && req.query.id) || 0);
      if (id > 0) {
        await sql`DELETE FROM audit_snapshots WHERE id = ${id}`;
      } else {
        await sql`DELETE FROM audit_snapshots`;
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
