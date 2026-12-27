const PATHS = {
  current: 'currentMatches',
  matches: 'matches',
  series: 'series',
  info: 'series_info',
  card: 'match_scorecard',
};

module.exports = async (req, res) => {
  const { type, id, search } = req.query;
  const key = process.env.CRICKET_API_KEY;
  if (!key) return res.status(500).json({ error: 'CRICKET_API_KEY set pannala' });
  if (!PATHS[type]) return res.status(400).json({ error: 'Thappana request' });

  const q = new URLSearchParams({ apikey: key, offset: '0' });
  if (id) q.set('id', id);
  if (search) q.set('search', search);

  try {
    const r = await fetch(`https://api.cricapi.com/v1/${PATHS[type]}?${q}`);
    const j = await r.json();
    if (j.status !== 'success') {
      return res.status(502).json({ error: j.reason || 'API error (daily limit aagirukkalaam)' });
    }
    // 100 hits/day: Vercel 15 nimisham cache pannum
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=300');
    res.status(200).json({ data: j.data });
  } catch (e) {
    res.status(502).json({ error: 'Cricket data kidaikkala' });
  }
};
