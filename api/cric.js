j.reasonexport default async function handler(req, res) {
  const key = process.env.CRICKET_API_KEY;
  if (!key) {
    return res.status(500).json({ error: "CRICKET_API_KEY add pannala" });
  }

  try {
    const url = `https://api.cricapi.com/v1/currentMatches?apikey=${key}&offset=0`;
    const r = await fetch(url);
    const json = await r.json();

    if (json.status !== "success") {
      return res.status(502).json({ error: json.reason || "API error" });
    }

    // 15 nimisham cache: daily limit save aagum
    res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=60");
    return res.status(200).json({ matches: json.data || [] });
  } catch (e) {
    return res.status(500).json({ error: "Data edukka mudiyala" });
  }
}
