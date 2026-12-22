import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_PATH = path.resolve('data/live-feed.json');
const since = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

const headers = {
  'Accept': 'application/vnd.github+json',
  'User-Agent': 'hariom-universe-daily-updater'
};

if (process.env.GITHUB_TOKEN) {
  headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

async function fetchJSON(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

const mapRepo = (r) => ({
  name: r.full_name,
  stars: r.stargazers_count,
  language: r.language || 'Code',
  desc: r.description || 'Trending open-source repository.',
  url: r.html_url
});

async function main() {
  const [topAllTimeRes, trendingRes] = await Promise.all([
    fetchJSON('https://api.github.com/search/repositories?q=stars:>100000&sort=stars&order=desc&per_page=12'),
    fetchJSON(`https://api.github.com/search/repositories?q=created:>${since}&sort=stars&order=desc&per_page=9`)
  ]);

  const payload = {
    updatedAt: new Date().toISOString(),
    source: 'github-actions-daily',
    topAllTime: (topAllTimeRes.items || []).map(mapRepo),
    trending: (trendingRes.items || []).map(mapRepo)
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Updated ${OUT_PATH} with ${payload.topAllTime.length} top and ${payload.trending.length} trending repos.`);
}

main().catch((err) => {
  console.error('Daily update failed:', err.message);
  process.exit(1);
});
