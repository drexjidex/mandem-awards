const cmd = require("../lib/redis.js");
const P = ["Uche","Vine","Ene","Ini","Demilade","Tishe","Donbright","Bola","Lolade","Thierry","Collins"];
async function stripFromBallots(ids) {
  const h = (await cmd(["HGETALL", "votes"])) || [];
  for (let k = 0; k < h.length; k += 2) {
    let pk; try { pk = JSON.parse(h[k + 1]); } catch (e) { continue; }
    let changed = false;
    for (const id of ids) if (pk && pk[id] !== undefined) { delete pk[id]; changed = true; }
    if (changed) await cmd(["HSET", "votes", h[k], JSON.stringify(pk)]);
  }
}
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
    else if (b.action === "resetall") await cmd(["DEL", "votes", "claims", "avatars", "cfg", "colors", "aliases"]);
    else if (b.action === "clearalias") {
      if (!P.includes(b.value)) return res.status(400).json({ error: "bad" });
      await cmd(["HDEL", "aliases", b.value]);
    }
    else if (b.action === "clearcolor") {
      if (!P.includes(b.value)) return res.status(400).json({ error: "bad" });
      await cmd(["HDEL", "colors", b.value]);
    }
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
      const id = String(b.value);
      if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) return res.status(400).json({ error: "bad" });
      await stripFromBallots([id]);
    }
    else if (b.action === "setq") {
      const l = b.value;
      if (!Array.isArray(l) || l.length < 1 || l.length > 100) return res.status(400).json({ error: "bad" });
      const clean = l.map((q) => ({ id: String((q && q.id) || ""), text: String((q && q.text) || "").trim().slice(0, 120) }));
      if (clean.some((q) => !q.text || !/^[A-Za-z0-9_-]{1,40}$/.test(q.id)) || new Set(clean.map((q) => q.id)).size !== clean.length)
        return res.status(400).json({ error: "bad" });
      await cmd(["SET", "questions", JSON.stringify(clean)]);
      const rem = (Array.isArray(b.removed) ? b.removed : []).map(String).filter((x) => /^[A-Za-z0-9_-]{1,40}$/.test(x));
      if (rem.length) await stripFromBallots(rem);
    }
    else if (b.action === "resetq") await cmd(["DEL", "questions"]);
    else if (b.action === "setnotes") {
      const v = b.value || {};
      const title = String(v.title || "").trim().slice(0, 80), body = String(v.body || "").trim().slice(0, 1500);
      if (!title && !body) return res.status(400).json({ error: "bad" });
      await cmd(["SET", "notes", JSON.stringify({ title, body, ts: Date.now() })]);
    }
    else if (b.action === "clearnotes") await cmd(["DEL", "notes"]);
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
