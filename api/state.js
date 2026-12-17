const cmd = require("../lib/redis.js");
function pairs(h) {
  const o = {};
  for (let i = 0; i < (h || []).length; i += 2) o[h[i]] = h[i + 1];
  return o;
}
module.exports = async (req, res) => {
  try {
    const [h, c, a, cl] = await Promise.all([cmd(["HGETALL", "votes"]), cmd(["GET", "cfg"]), cmd(["HGETALL", "avatars"]), cmd(["HKEYS", "claims"])]);
    const raw = pairs(h), votes = {};
    for (const k of Object.keys(raw)) { try { votes[k] = JSON.parse(raw[k]); } catch (e) {} }
    let cfg = {};
    try { cfg = c ? JSON.parse(c) : {}; } catch (e) {}
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ votes, cfg, avatars: pairs(a), claimed: cl || [] });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
