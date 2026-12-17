const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
const DEFAULT_N = 37; // default questions have ids "0".."36"
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!P.includes(b.who) || !b.picks || typeof b.picks !== "object") return res.status(400).json({ error: "bad" });
  try {
    const owner = await cmd(["HGET", "claims", b.who]);
    if (!owner || owner !== b.token) return res.status(403).json({ error: "notyours" });
    // which question ids are valid right now (custom list, or the 37 defaults)
    let ids = null;
    try { const q = await cmd(["GET", "questions"]); if (q) ids = new Set(JSON.parse(q).map((x) => String(x.id))); } catch (e) {}
    const picks = {};
    for (const k of Object.keys(b.picks)) {
      const p = b.picks[k];
      const ok = ids ? ids.has(k) : (/^\d+$/.test(k) && Number(k) < DEFAULT_N);
      if (ok && ((P.includes(p) && p !== b.who) || p === "skip")) picks[k] = p;
    }
    await cmd(["HSET", "votes", b.who, JSON.stringify(picks)]);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
