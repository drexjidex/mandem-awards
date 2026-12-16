const cmd = require("../lib/redis.js");
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!process.env.ADMIN_KEY || b.key !== process.env.ADMIN_KEY) return res.status(401).json({ error: "key" });
  try {
    if (b.action === "hold") await cmd(["SET", "cfg", JSON.stringify({ hold: !!b.value })]);
    else if (b.action === "reset") await cmd(["DEL", "votes"]);
    else return res.status(400).json({ error: "bad" });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
