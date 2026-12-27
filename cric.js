export default async function handler(req, res) {
  const { e, id, search } = req.query;
  if (!["currentMatches", "series", "series_info", "match_scorecard"].includes(e))
    return res.status(400).json({ status: "failure", reason: "Bad request" });
  const key = process.env.CRICKET_API_KEY;
  if (!key) return res.status(500).json({ status: "failure", reason: "CRICKET_API_KEY set pannala" });
  const q = new URLSearchParams({ apikey: key, offset: "0" });
  if (id) q.set("id", id);
  if (search) q.set("search", search);
  try {
    const r = await fetch(`https://api.cricapi.com/v1/${e}?${q}`);
    const d = await r.json();
    delete d.apikey; // key browser-ku pogakoodathu
    if (d.status === "success") {
      const sec = e.startsWith("series") ? 21600 : 900; // 100 hits/day save panna
      res.setHeader("Cache-Control", `s-maxage=${sec}, stale-while-revalidate=60`);
    }
    res.status(200).json(d);
  } catch {
    res.status(502).json({ status: "failure", reason: "CricketData reach aagala" });
  }
}
