const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
const OLD = ["#e63946","#3a63ff","#f4a62a","#2bb673","#9b5de5","#00bbf9","#f15bb5","#b5e61d","#b07a4a","#e8e4e6","#6c7a89","#ff7b00","#14b8a6","#ffe14d","#c026d3"];
const PAL = ["#e5465b","#5582ff","#f0ae30","#36c97c","#a870f5","#1db4e6","#ee62ab","#a6d02c","#c58a54","#b8c0cc","#cdbd7c","#f47a2c","#24bcaa","#7f70f5","#d44ccc"];
const MID = ["#c2394a","#3f6bd6","#c28a1c","#2c9a63","#8a52c4","#2f8fb5","#c4507f","#86962a","#9a6b44","#8c97a5","#a89a6a","#cc6a1f","#1f9488","#6a5bd0","#b53fb0"];
const DARK1 = ["#8b2230","#2d4fa8","#8a6d12","#1f7a4a","#6e3a9c","#2a6f8f","#a03a5e","#5d6b1f","#6b4a32","#6f7b88","#7d7456","#8f4a17","#17706b","#4a3fa0","#9a2f86"];
const norm = (x) => { let i = OLD.indexOf(x); if (i < 0) i = DARK1.indexOf(x); if (i < 0) i = MID.indexOf(x); return i >= 0 ? PAL[i] : x; };
const HEX = /^#[0-9a-fA-F]{6}$/;
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!P.includes(b.who) || typeof b.token !== "string" || !HEX.test(b.color)) return res.status(400).json({ error: "bad" });
  try {
    const owner = await cmd(["HGET", "claims", b.who]);
    if (!owner || owner !== b.token) return res.status(403).json({ error: "notyours" });
    const h = (await cmd(["HGETALL", "colors"])) || [];
    for (let k = 0; k < h.length; k += 2) if (norm(h[k + 1]).toLowerCase() === b.color.toLowerCase() && h[k] !== b.who) return res.status(409).json({ error: "taken" });
    await cmd(["HSET", "colors", b.who, b.color]);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
