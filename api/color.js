const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
const PAL = ["#e63946","#3a63ff","#f4a62a","#2bb673","#9b5de5","#00bbf9","#f15bb5","#b5e61d","#b07a4a","#e8e4e6","#6c7a89","#ff7b00","#14b8a6","#ffe14d","#c026d3"];
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!P.includes(b.who) || typeof b.token !== "string" || !PAL.includes(b.color)) return res.status(400).json({ error: "bad" });
  try {
    const owner = await cmd(["HGET", "claims", b.who]);
    if (!owner || owner !== b.token) return res.status(403).json({ error: "notyours" });
    const h = (await cmd(["HGETALL", "colors"])) || [];
    for (let k = 0; k < h.length; k += 2) if (h[k + 1] === b.color && h[k] !== b.who) return res.status(409).json({ error: "taken" });
    await cmd(["HSET", "colors", b.who, b.color]);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
