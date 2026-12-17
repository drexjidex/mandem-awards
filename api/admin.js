const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!process.env.ADMIN_KEY || b.key !== process.env.ADMIN_KEY) return res.status(401).json({ error: "key" });
  try {
    if (b.action === "hold") await cmd(["SET", "cfg", JSON.stringify({ hold: !!b.value })]);
    else if (b.action === "reset") await cmd(["DEL", "votes", "claims"]);
    else if (b.action === "unclaim") {
      if (!P.includes(b.value)) return res.status(400).json({ error: "bad" });
      await cmd(["HDEL", "claims", b.value]);
    }
    else if (b.action === "avatar") {
      const v = b.value || {};
      if (!P.includes(v.name) || typeof v.data !== "string" || !/^data:image\/jpeg;base64,/.test(v.data) || v.data.length > 300000)
        return res.status(400).json({ error: "bad" });
      await cmd(["HSET", "avatars", v.name, v.data]);
    } else return res.status(400).json({ error: "bad" });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
