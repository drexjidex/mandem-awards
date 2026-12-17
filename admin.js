const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  const b = req.body || {};
  if (!process.env.ADMIN_KEY || b.key !== process.env.ADMIN_KEY) return res.status(401).json({ error: "key" });
  try {
    if (b.action === "hold" || b.action === "share") {
      let cur = {};
      try { const r = await cmd(["GET", "cfg"]); cur = r ? JSON.parse(r) : {}; } catch (e) {}
      cur[b.action] = !!b.value;
      await cmd(["SET", "cfg", JSON.stringify(cur)]);
    }
    else if (b.action === "reset") await cmd(["DEL", "votes", "claims"]);
    else if (b.action === "resetall") await cmd(["DEL", "votes", "claims", "avatars", "cfg"]);
    else if (b.action === "unclaim") {
      if (!P.includes(b.value)) return res.status(400).json({ error: "bad" });
      await cmd(["HDEL", "claims", b.value]);
    }
    else if (b.action === "clearvotes") {
      if (!P.includes(b.value)) return res.status(400).json({ error: "bad" });
      await cmd(["HDEL", "votes", b.value]);
    }
    else if (b.action === "removephoto") {
      if (!P.includes(b.value)) return res.status(400).json({ error: "bad" });
      await cmd(["HDEL", "avatars", b.value]);
    }
    else if (b.action === "clearcat") {
      const i = Number(b.value);
      if (!Number.isInteger(i) || i < 0 || i >= 37) return res.status(400).json({ error: "bad" });
      const h = (await cmd(["HGETALL", "votes"])) || [];
      for (let k = 0; k < h.length; k += 2) {
        let pk; try { pk = JSON.parse(h[k + 1]); } catch (e) { continue; }
        if (pk && pk[i] !== undefined) { delete pk[i]; await cmd(["HSET", "votes", h[k], JSON.stringify(pk)]); }
      }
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
