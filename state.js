const cmd = require("../lib/redis.js");
module.exports = async (req, res) => {
  try {
    const [h, c] = await Promise.all([cmd(["HGETALL", "votes"]), cmd(["GET", "cfg"])]);
    const votes = {};
    for (let i = 0; i < (h || []).length; i += 2) {
      try { votes[h[i]] = JSON.parse(h[i + 1]); } catch (e) {}
    }
    let cfg = {};
    try { cfg = c ? JSON.parse(c) : {}; } catch (e) {}
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ votes, cfg });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
