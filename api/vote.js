const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
const N = 37;
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!P.includes(b.who) || !b.picks || typeof b.picks !== "object") return res.status(400).json({ error: "bad" });
  const picks = {};
  for (const k of Object.keys(b.picks)) {
    const i = Number(k), p = b.picks[k];
    if (Number.isInteger(i) && i >= 0 && i < N && ((P.includes(p) && p !== b.who) || p === "skip")) picks[i] = p;
  }
  try {
    const owner = await cmd(["HGET", "claims", b.who]);
    if (!owner || owner !== b.token) return res.status(403).json({ error: "notyours" });
    await cmd(["HSET", "votes", b.who, JSON.stringify(picks)]);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
