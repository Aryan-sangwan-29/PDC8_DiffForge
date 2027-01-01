const { neon } = require("@neondatabase/serverless");

module.exports = async (req, res) => {
  if (!process.env.DATABASE_URL) {
    return res.status(200).json({ ok: true, db: "offline-fallback", reason: "DATABASE_URL missing" });
  }
  try {
    const sql = neon(process.env.DATABASE_URL);
    await sql`SELECT 1`;
    return res.status(200).json({ ok: true, db: "neon-connected" });
  } catch (err) {
    return res.status(500).json({ ok: false, db: "error", message: err.message });
  }
};
