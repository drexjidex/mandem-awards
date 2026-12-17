const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!P.includes(b.who) || typeof b.token !== "string" || typeof b.alias !== "string") return res.status(400).json({ error: "bad" });
  const a = b.alias.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);
  try {
    const owner = await cmd(["HGET", "claims", b.who]);
    if (!owner || owner !== b.token) return res.status(403).json({ error: "notyours" });
    if (!a) await cmd(["HDEL", "aliases", b.who]);
    else await cmd(["HSET", "aliases", b.who, a]);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
