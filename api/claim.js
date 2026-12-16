const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!P.includes(b.who) || typeof b.token !== "string" || b.token.length < 16 || b.token.length > 100)
    return res.status(400).json({ error: "bad" });
  try {
    // HSETNX only sets if nobody has claimed this name yet (atomic, so no race)
    const set = await cmd(["HSETNX", "claims", b.who, b.token]);
    if (set === 1) return res.status(200).json({ ok: true });
    const cur = await cmd(["HGET", "claims", b.who]);
    if (cur === b.token) return res.status(200).json({ ok: true }); // same phone re-claiming
    return res.status(409).json({ error: "taken" });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
