const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!P.includes(b.who) || typeof b.token !== "string") return res.status(400).json({ error: "bad" });
  const removing = b.remove === true;
  if (!removing && (typeof b.data !== "string" || !/^data:image\/jpeg;base64,/.test(b.data) || b.data.length > 300000))
    return res.status(400).json({ error: "bad" });
  try {
    // only the phone that claimed this name can change or remove its photo
    const owner = await cmd(["HGET", "claims", b.who]);
    if (!owner || owner !== b.token) return res.status(403).json({ error: "notyours" });
    if (removing) await cmd(["HDEL", "avatars", b.who]);
    else await cmd(["HSET", "avatars", b.who, b.data]);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
