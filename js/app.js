import {
  OTT_PLATFORMS,
  TV_CHANNELS,
  TOP_YOUTUBERS,
  TOP_AI_PLATFORMS,
  GITHUB_FALLBACK_TOP,
  GITHUB_FALLBACK_TRENDING,
  FREE_TOOLS,
  PROMPT_SITES,
  VIRAL_PROMPTS,
  CENTRAL_GOVT_PORTALS,
  INDIA_STATES_PORTALS,
  MARKET_PLATFORMS,
  CODING_PLATFORMS,
  FREE_COURSES,
  WORKFLOW_SITES,
  CREATOR_WORKFLOWS
} from './data.js';
import { PC_AND_ANDROID_MODS, POWER_IDEAS_50 } from './mods-and-gems.js';
import { CSC_SERVICES_PORTALS, OFFICIAL_PDF_FORMS, PC_MAC_APPS } from './csc-and-apps.js';
import { APP_DOWNLOAD_HUBS, INDIA_GOVT_IDS, DIRECT_SHORTCUTS, SARKARI_JOB_PORTALS, SAFETY_ALTERNATIVES } from './ids-and-shortcuts.js';

const STORAGE_KEYS = {
  bookmarks: 'hariom_universe_bookmarks_v1',
  theme: 'hariom_universe_theme_v1'
};

const THEMES = ['crimson', 'cyber', 'gold'];

const state = {
  ghTab: 'trending',
  ghTrending: [...GITHUB_FALLBACK_TRENDING],
  ghAllTime: [...GITHUB_FALLBACK_TOP],
  ghSource: 'Snapshot',
  ottFilter: 'All',
  ytFilter: 'All',
  ytSearch: '',
  ytShowAll: false,
  aiFilter: 'All',
  toolFilter: 'All',
  promptSiteFilter: 'All',
  vaultFilter: 'All',
  indiaFilter: 'All',
  stateSearch: '',
  codingFilter: 'All',
  coursesFilter: 'All',
  modsFilter: 'All',
  modsSearch: '',
  modsShowAll: false,
  ideasFilter: 'All',
  ideasSearch: '',
  ideasShowAll: false,
  cscFilter: 'All',
  cscSearch: '',
  appsFilter: 'All',
  appsSearch: '',
  shortcutsFilter: 'All',
  idsSearch: '',
  downloadsFilter: 'All',
  jobsFilter: 'All',
  jobsSearch: '',
  cryptoData: null,
  cryptoSource: 'Connecting...',
  bookmarks: loadBookmarks()
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function formatStars(n) {
  if (!n) return '0';
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k`;
  return String(n);
}

function loadBookmarks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.bookmarks) || '[]');
  } catch {
    return [];
  }
}

function saveBookmarks() {
  localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(state.bookmarks));
  updateBookmarkCount();
}

function isSaved(id) {
  return state.bookmarks.some((b) => b.id === id);
}

function toggleBookmark(item) {
  const idx = state.bookmarks.findIndex((b) => b.id === item.id);
  if (idx >= 0) {
    state.bookmarks.splice(idx, 1);
    showToast(`Removed from Favorites`);
  } else {
    state.bookmarks.unshift(item);
    showToast(`★ Saved "${item.title}"`);
  }
  saveBookmarks();
  renderAll();
  renderBookmarksDrawer();
}

function updateBookmarkCount() {
  $('#bookmark-count').textContent = state.bookmarks.length;
}

let toastTimer;
function showToast(msg) {
  const toast = $('#toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function starButton(item) {
  const saved = isSaved(item.id);
  const payload = escapeHtml(JSON.stringify(item));
  return `<button type="button" class="star-btn ${saved ? 'saved' : ''}" data-bookmark='${payload}' title="${saved ? 'Remove favorite' : 'Save favorite'}" aria-label="Toggle favorite">${saved ? '★' : '☆'}</button>`;
}

// ---------- RENDERERS ----------

function renderGitHub() {
  const grid = $('#github-grid');
  const list = state.ghTab === 'trending' ? state.ghTrending : state.ghAllTime;
  $('#github-source-badge').textContent = state.ghSource;

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state">No repositories loaded yet. Click Refresh Live.</div>`;
    return;
  }

  grid.innerHTML = list.map((repo, idx) => {
    const rank = idx + 1;
    const isTop = rank <= 10;
    const item = {
      id: `gh-${repo.name}`,
      title: repo.name,
      category: `GitHub ${state.ghTab === 'trending' ? 'Trending' : 'Top Star'}`,
      url: repo.url
    };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${rank}${rank === 1 ? ' 👑' : ''}</span>
            <span class="mini-tag accent-tag">⭐ ${formatStars(repo.stars)}</span>
            ${repo.language ? `<span class="mini-tag">${escapeHtml(repo.language)}</span>` : ''}
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(repo.name)}</h3>
        <p class="card-desc">${escapeHtml(repo.desc || 'Open-source repository on GitHub.')}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(repo.url)}" target="_blank" rel="noopener noreferrer">Open Repo ↗</a>
          <span class="mini-tag">${state.ghTab === 'trending' ? 'Live Radar' : 'All-Time'}</span>
        </div>
      </article>`;
  }).join('');
}

function renderOTT() {
  const grid = $('#ott-grid');
  const f = state.ottFilter;

  if (f === 'Channels') {
    grid.innerHTML = TV_CHANNELS.map((ch, idx) => {
      const item = { id: `tv-${ch.name}`, title: ch.name, category: `Live TV • ${ch.category}`, url: ch.url };
      return `
        <article class="u-card">
          <div class="card-top">
            <div class="tag-row">
              <span class="rank-badge">TV #${idx + 1}</span>
              <span class="mini-tag accent-tag">${escapeHtml(ch.category)}</span>
            </div>
            ${starButton(item)}
          </div>
          <h3 class="card-title">${escapeHtml(ch.name)}</h3>
          <p class="card-desc">${escapeHtml(ch.desc)}</p>
          <div class="card-footer">
            <a class="card-link" href="${escapeHtml(ch.url)}" target="_blank" rel="noopener noreferrer">Watch Live ↗</a>
          </div>
        </article>`;
    }).join('');
    return;
  }

  const list = OTT_PLATFORMS.filter((p) => {
    if (f === 'All') return true;
    if (f === 'Top 10') return p.rank <= 10;
    if (f === 'Free') return p.price === 'Free' || p.price === 'Freemium';
    return p.category === f;
  });

  grid.innerHTML = list.map((p) => {
    const isTop = p.rank <= 10;
    const item = { id: `ott-${p.name}`, title: p.name, category: `OTT • ${p.category}`, url: p.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${p.rank}${isTop ? ' TOP 10' : ''}</span>
            <span class="mini-tag">${escapeHtml(p.category)}</span>
            <span class="mini-tag accent-tag">${escapeHtml(p.price)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(p.name)}</h3>
        <p class="card-desc">${escapeHtml(p.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">Open Platform ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderYouTubers() {
  const grid = $('#yt-grid');
  const q = state.ytSearch.trim().toLowerCase();
  const f = state.ytFilter;

  const filtered = TOP_YOUTUBERS.filter((yt) => {
    const matchFilter =
      f === 'All' ||
      (f === 'Top 10' && yt.rank <= 10) ||
      yt.region === f ||
      yt.category === f;
    const matchSearch =
      !q ||
      yt.name.toLowerCase().includes(q) ||
      yt.category.toLowerCase().includes(q) ||
      yt.region.toLowerCase().includes(q) ||
      `#${yt.rank}`.includes(q);
    return matchFilter && matchSearch;
  });

  const shouldSlice = !state.ytShowAll && f === 'All' && !q;
  const visible = shouldSlice ? filtered.slice(0, 20) : filtered;
  const toggleBtn = $('#yt-toggle-btn');

  if (f === 'All' && !q && filtered.length > 20) {
    toggleBtn.style.display = 'inline-flex';
    toggleBtn.textContent = state.ytShowAll ? 'Collapse to Top 20' : `Show All ${filtered.length} YouTubers`;
  } else {
    toggleBtn.style.display = 'none';
  }

  if (!visible.length) {
    grid.innerHTML = `<div class="empty-state">No YouTubers matched "${escapeHtml(state.ytSearch)}".</div>`;
    return;
  }

  grid.innerHTML = visible.map((yt) => {
    const isTop = yt.rank <= 10;
    const item = { id: `yt-${yt.rank}`, title: yt.name, category: `YouTube #${yt.rank} (${yt.subs})`, url: yt.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${yt.rank}${isTop ? ' 👑' : ''}</span>
            <span class="mini-tag accent-tag">${escapeHtml(yt.subs)}</span>
            <span class="mini-tag">${yt.region === 'India' ? '🇮🇳' : '🌍'} ${escapeHtml(yt.category)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(yt.name)}</h3>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(yt.url)}" target="_blank" rel="noopener noreferrer">Open Channel ↗</a>
          <span class="mini-tag">${escapeHtml(yt.region)}</span>
        </div>
      </article>`;
  }).join('');
}

function renderAI() {
  const grid = $('#ai-grid');
  const f = state.aiFilter;

  const list = TOP_AI_PLATFORMS.filter((ai) => {
    if (f === 'All') return true;
    if (f === 'Top 10') return ai.rank <= 10;
    if (f === 'LLM') return /LLM|Reasoning|Search/i.test(ai.category);
    if (f === 'Video') return /Video|Motion/i.test(ai.category);
    if (f === 'Image') return /Image|Design/i.test(ai.category);
    if (f === 'Coding') return /Coding|UI|Fullstack/i.test(ai.category);
    if (f === 'Audio') return /Voice|Music/i.test(ai.category);
    if (f === 'Free') return ai.pricing === 'Free' || ai.pricing === 'Freemium';
    return true;
  });

  grid.innerHTML = list.map((ai) => {
    const isTop = ai.rank <= 10;
    const item = { id: `ai-${ai.rank}`, title: ai.name, category: `AI #${ai.rank} • ${ai.category}`, url: ai.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${ai.rank}${isTop ? ' TOP 10' : ''}</span>
            <span class="mini-tag accent-tag">${escapeHtml(ai.pricing)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(ai.name)}</h3>
        <p class="card-desc">${escapeHtml(ai.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(ai.url)}" target="_blank" rel="noopener noreferrer">Launch AI ↗</a>
          <span class="mini-tag">${escapeHtml(ai.category)}</span>
        </div>
      </article>`;
  }).join('');
}

function renderTools() {
  const grid = $('#tools-grid');
  const f = state.toolFilter;

  const list = FREE_TOOLS.filter((t) => {
    if (f === 'All') return true;
    if (f === 'Top 10') return t.rank <= 10;
    if (f === 'Video') return /Video|Media/i.test(t.category);
    if (f === 'Utility') return /Utility|Converter|Productivity|Academic|All-in-One/i.test(t.category);
    return t.category === f;
  });

  grid.innerHTML = list.map((t) => {
    const isTop = t.rank <= 10;
    const item = { id: `tool-${t.rank}`, title: t.name, category: `Free Tool • ${t.category}`, url: t.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${t.rank}${isTop ? ' TOP 10' : ''}</span>
            <span class="mini-tag accent-tag">${escapeHtml(t.category)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(t.name)}</h3>
        <p class="card-desc">${escapeHtml(t.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(t.url)}" target="_blank" rel="noopener noreferrer">Use Free Tool ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderPromptSites() {
  const grid = $('#prompt-sites-grid');
  const f = state.promptSiteFilter;

  const list = PROMPT_SITES.filter((s) => {
    if (f === 'All') return true;
    if (f === 'Top 10') return s.rank <= 10;
    return s.category.toLowerCase().includes(f.toLowerCase());
  });

  grid.innerHTML = list.map((s) => {
    const isTop = s.rank <= 10;
    const item = { id: `ps-${s.rank}`, title: s.name, category: `Prompts • ${s.category}`, url: s.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${s.rank}${isTop ? ' TOP 10' : ''}</span>
            <span class="mini-tag accent-tag">${escapeHtml(s.category)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(s.name)}</h3>
        <p class="card-desc">${escapeHtml(s.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">Explore Prompts ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderPromptVault() {
  const grid = $('#prompt-vault-grid');
  const f = state.vaultFilter;
  const list = VIRAL_PROMPTS.filter((p) => f === 'All' || p.category === f);

  grid.innerHTML = list.map((p) => `
    <article class="u-card is-top10">
      <div class="card-top">
        <div class="tag-row">
          <span class="rank-badge top">${escapeHtml(p.category)}</span>
          <span class="mini-tag">${escapeHtml(p.tool)}</span>
        </div>
      </div>
      <h3 class="card-title">${escapeHtml(p.title)}</h3>
      <div class="prompt-text">${escapeHtml(p.prompt)}</div>
      <div class="card-footer">
        <button type="button" class="btn btn-primary btn-xs copy-prompt-btn" data-prompt="${escapeHtml(p.prompt)}">📋 Copy Prompt</button>
      </div>
    </article>
  `).join('');
}

function renderIndiaPortals() {
  const grid = $('#india-grid');
  const f = state.indiaFilter;
  const q = state.stateSearch.trim().toLowerCase();

  if (f === 'Central') {
    const filtered = CENTRAL_GOVT_PORTALS.filter((p) =>
      !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
    grid.innerHTML = filtered.map((p, idx) => {
      const item = { id: `gov-${p.name}`, title: p.name, category: `Central Govt • ${p.category}`, url: p.url };
      return `
        <article class="u-card is-top10">
          <div class="card-top">
            <div class="tag-row">
              <span class="rank-badge top">🏛️ #${idx + 1}</span>
              <span class="mini-tag accent-tag">${escapeHtml(p.category)}</span>
            </div>
            ${starButton(item)}
          </div>
          <h3 class="card-title">${escapeHtml(p.name)}</h3>
          <p class="card-desc">${escapeHtml(p.desc)}</p>
          <div class="card-footer">
            <a class="card-link" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">Official Portal ↗</a>
          </div>
        </article>`;
    }).join('');
    return;
  }

  const list = INDIA_STATES_PORTALS.filter((s) => {
    const regionMatch =
      f === 'All' ||
      (f === 'CentralRegion' && s.region === 'Central') ||
      s.region === f;
    const searchMatch =
      !q ||
      s.state.toLowerCase().includes(q) ||
      s.portalName.toLowerCase().includes(q) ||
      s.schemes.toLowerCase().includes(q) ||
      s.region.toLowerCase().includes(q);
    return regionMatch && searchMatch;
  });

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state">No state or scheme matched "${escapeHtml(state.stateSearch)}".</div>`;
    return;
  }

  grid.innerHTML = list.map((s) => {
    const item = { id: `in-${s.state}`, title: `${s.state} — ${s.portalName}`, category: `India ${s.type}`, url: s.url };
    return `
      <article class="u-card">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${s.type === 'State' ? 'top' : ''}">${s.type === 'State' ? 'STATE' : 'UT'}</span>
            <span class="mini-tag">${escapeHtml(s.region)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(s.state)}</h3>
        <p class="card-desc"><strong>${escapeHtml(s.portalName)}</strong> — ${escapeHtml(s.schemes)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">Forms Portal ↗</a>
          ${s.secondaryUrl ? `<a class="card-link secondary" href="${escapeHtml(s.secondaryUrl)}" target="_blank" rel="noopener noreferrer">Schemes / Govt ↗</a>` : ''}
        </div>
      </article>`;
  }).join('');
}

function renderBookmarksDrawer() {
  const container = $('#bookmarks-list');
  if (!state.bookmarks.length) {
    container.innerHTML = `<div class="empty-state">Tap the ☆ icon on any card to save it here!</div>`;
    return;
  }
  container.innerHTML = state.bookmarks.map((b) => `
    <div class="u-card" style="padding:12px;">
      <div class="card-top" style="margin-bottom:6px;">
        <span class="mini-tag accent-tag">${escapeHtml(b.category)}</span>
        <button type="button" class="close-btn remove-bm" data-id="${escapeHtml(b.id)}">Remove</button>
      </div>
      <div class="card-title" style="font-size:0.95rem;margin-bottom:8px;">${escapeHtml(b.title)}</div>
      <a class="card-link" href="${escapeHtml(b.url)}" target="_blank" rel="noopener noreferrer">Open Link ↗</a>
    </div>
  `).join('');
}

function renderCrypto() {
  const grid = $('#crypto-grid');
  if (!grid) return;
  $('#crypto-source-badge').textContent = state.cryptoSource;

  if (!state.cryptoData || !state.cryptoData.length) {
    grid.innerHTML = `<div class="empty-state">Live prices not loaded yet (offline or rate-limited). Tap <strong>Refresh Prices</strong> or visit <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer" style="color:var(--accent-bright);">CoinGecko</a> directly.</div>`;
    return;
  }

  grid.innerHTML = state.cryptoData.map((c) => {
    const chg = Number(c.price_change_percentage_24h || 0);
    const up = chg >= 0;
    const priceUsd = Number(c.current_price || 0).toLocaleString('en-US', { maximumFractionDigits: c.current_price >= 1 ? 2 : 5 });
    const priceInr = c.priceInr ? `₹${Number(c.priceInr).toLocaleString('en-IN', { maximumFractionDigits: c.priceInr >= 1 ? 0 : 3 })}` : '';
    return `
      <article class="u-card ${c.market_cap_rank <= 3 ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${c.market_cap_rank <= 3 ? 'top' : ''}">#${c.market_cap_rank}</span>
            <span class="mini-tag" style="color:${up ? '#4ade80' : '#fb7185'};border-color:${up ? 'rgba(74,222,128,0.4)' : 'rgba(251,113,133,0.4)'};">${up ? '▲' : '▼'} ${Math.abs(chg).toFixed(2)}%</span>
          </div>
        </div>
        <h3 class="card-title">${escapeHtml(c.name)} <span style="color:var(--text-muted);font-size:0.85rem;">(${escapeHtml(c.symbol.toUpperCase())})</span></h3>
        <p class="card-desc" style="font-family:'JetBrains Mono',monospace;font-size:1.05rem;color:var(--text);margin-bottom:8px;">
          $${priceUsd}
          ${priceInr ? `<span style="display:block;font-size:0.78rem;color:var(--text-muted);margin-top:2px;">${priceInr}</span>` : ''}
        </p>
        <div class="card-footer">
          <a class="card-link" href="https://www.coingecko.com/en/coins/${escapeHtml(c.id)}" target="_blank" rel="noopener noreferrer">Live Chart ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderMarketPlatforms() {
  const grid = $('#market-platforms-grid');
  if (!grid) return;
  grid.innerHTML = MARKET_PLATFORMS.map((m) => {
    const item = { id: `mkt-${m.rank}`, title: m.name, category: `Markets • ${m.category}`, url: m.url };
    return `
      <article class="u-card">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge top">#${m.rank}</span>
            <span class="mini-tag accent-tag">${escapeHtml(m.category)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(m.name)}</h3>
        <p class="card-desc">${escapeHtml(m.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(m.url)}" target="_blank" rel="noopener noreferrer">Open Portal ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderCoding() {
  const grid = $('#coding-grid');
  if (!grid) return;
  const f = state.codingFilter;
  const list = CODING_PLATFORMS.filter((c) => f === 'All' || (f === 'Top 10' && c.rank <= 10) || c.category === f);
  grid.innerHTML = list.map((c) => {
    const isTop = c.rank <= 10;
    const item = { id: `code-${c.rank}`, title: c.name, category: `Coding • ${c.category}`, url: c.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${c.rank}${isTop ? ' TOP 10' : ''}</span>
            <span class="mini-tag accent-tag">${escapeHtml(c.category)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(c.name)}</h3>
        <p class="card-desc">${escapeHtml(c.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">Start Learning ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderCourses() {
  const grid = $('#courses-grid');
  if (!grid) return;
  const f = state.coursesFilter;
  const list = FREE_COURSES.filter((c) => {
    if (f === 'All') return true;
    if (f === 'Top 10') return c.rank <= 10;
    if (f === 'India') return /India/i.test(c.category);
    if (f === 'Tech') return /Tech|AI|Dev|Cyber|Marketing/i.test(c.category);
    return c.category === f;
  });
  grid.innerHTML = list.map((c) => {
    const isTop = c.rank <= 10;
    const item = { id: `crs-${c.rank}`, title: c.name, category: `Free Course • ${c.category}`, url: c.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${c.rank}${isTop ? ' TOP 10' : ''}</span>
            <span class="mini-tag accent-tag">${escapeHtml(c.category)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(c.name)}</h3>
        <p class="card-desc">${escapeHtml(c.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">Open Course ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderWorkflows() {
  const sitesGrid = $('#workflow-sites-grid');
  const bpGrid = $('#workflow-blueprints-grid');
  if (sitesGrid) {
    sitesGrid.innerHTML = WORKFLOW_SITES.map((w) => {
      const item = { id: `wf-site-${w.rank}`, title: w.name, category: `Workflow • ${w.category}`, url: w.url };
      return `
        <article class="u-card">
          <div class="card-top">
            <div class="tag-row">
              <span class="rank-badge top">#${w.rank}</span>
              <span class="mini-tag accent-tag">${escapeHtml(w.category)}</span>
            </div>
            ${starButton(item)}
          </div>
          <h3 class="card-title">${escapeHtml(w.name)}</h3>
          <p class="card-desc">${escapeHtml(w.desc)}</p>
          <div class="card-footer">
            <a class="card-link" href="${escapeHtml(w.url)}" target="_blank" rel="noopener noreferrer">Open Templates ↗</a>
          </div>
        </article>`;
    }).join('');
  }
  if (bpGrid) {
    bpGrid.innerHTML = CREATOR_WORKFLOWS.map((bp) => `
      <article class="u-card is-top10">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge top">${escapeHtml(bp.category)}</span>
            <span class="mini-tag">${escapeHtml(bp.tools)}</span>
          </div>
        </div>
        <h3 class="card-title">${escapeHtml(bp.title)}</h3>
        <pre class="prompt-text" style="white-space:pre-wrap;">${escapeHtml(bp.steps)}</pre>
        <div class="card-footer">
          <button type="button" class="btn btn-primary btn-xs copy-prompt-btn" data-prompt="${escapeHtml(`${bp.title}\nStack: ${bp.tools}\n${bp.steps}`)}">📋 Copy Blueprint</button>
        </div>
      </article>
    `).join('');
  }
}

function renderMods() {
  const grid = $('#mods-grid');
  if (!grid) return;
  const f = state.modsFilter;
  const q = state.modsSearch.trim().toLowerCase();

  const filtered = PC_AND_ANDROID_MODS.filter((m) => {
    const matchFilter =
      f === 'All' ||
      (f === 'Top 10' && m.rank <= 10) ||
      m.platform === f ||
      m.category === f;
    const matchSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.desc.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.platform.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const shouldSlice = !state.modsShowAll && f === 'All' && !q;
  const visible = shouldSlice ? filtered.slice(0, 16) : filtered;
  const toggleBtn = $('#mods-toggle-btn');

  if (toggleBtn) {
    if (f === 'All' && !q && filtered.length > 16) {
      toggleBtn.style.display = 'inline-flex';
      toggleBtn.textContent = state.modsShowAll ? 'Collapse Mods View' : `Show All ${filtered.length} Mod Sites`;
    } else {
      toggleBtn.style.display = 'none';
    }
  }

  if (!visible.length) {
    grid.innerHTML = `<div class="empty-state">No mod sites matched "${escapeHtml(state.modsSearch)}".</div>`;
    return;
  }

  grid.innerHTML = visible.map((m) => {
    const isTop = m.rank <= 10 || m.rank === 26 || m.rank === 27;
    const item = { id: `mod-${m.rank}`, title: m.name, category: `${m.platform} Mod • ${m.category}`, url: m.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${m.rank}</span>
            <span class="mini-tag accent-tag">${m.platform === 'PC' ? '🖥️ PC' : '📱 Android'}</span>
            <span class="mini-tag">${escapeHtml(m.category)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(m.name)}</h3>
        <p class="card-desc">${escapeHtml(m.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(m.url)}" target="_blank" rel="noopener noreferrer">Open Official Site ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderIdeas() {
  const grid = $('#ideas-grid');
  if (!grid) return;
  const f = state.ideasFilter;
  const q = state.ideasSearch.trim().toLowerCase();

  const filtered = POWER_IDEAS_50.filter((g) => {
    const matchFilter = f === 'All' || g.category === f;
    const matchSearch =
      !q ||
      g.name.toLowerCase().includes(q) ||
      g.desc.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const shouldSlice = !state.ideasShowAll && f === 'All' && !q;
  const visible = shouldSlice ? filtered.slice(0, 16) : filtered;
  const toggleBtn = $('#ideas-toggle-btn');

  if (toggleBtn) {
    if (f === 'All' && !q && filtered.length > 16) {
      toggleBtn.style.display = 'inline-flex';
      toggleBtn.textContent = state.ideasShowAll ? 'Collapse Ideas View' : `Show All ${filtered.length} Ideas`;
    } else {
      toggleBtn.style.display = 'none';
    }
  }

  if (!visible.length) {
    grid.innerHTML = `<div class="empty-state">No ideas matched "${escapeHtml(state.ideasSearch)}".</div>`;
    return;
  }

  grid.innerHTML = visible.map((g) => {
    const isTop = g.rank <= 10;
    const item = { id: `idea-${g.rank}`, title: g.name, category: `Gem • ${g.category}`, url: g.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${g.rank}</span>
            <span class="mini-tag accent-tag">${escapeHtml(g.category)}</span>
          </div>
          ${starButton(item)}
        </div>
        <h3 class="card-title">${escapeHtml(g.name)}</h3>
        <p class="card-desc">${escapeHtml(g.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(g.url)}" target="_blank" rel="noopener noreferrer">Explore Gem ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderCSC() {
  const grid = $('#csc-grid');
  if (!grid) return;
  const f = state.cscFilter;
  const q = state.cscSearch.trim().toLowerCase();

  const source = f === 'PDF Forms' ? OFFICIAL_PDF_FORMS : CSC_SERVICES_PORTALS;
  const filtered = source.filter((item) => {
    const matchFilter = f === 'All' || f === 'PDF Forms' || item.category === f;
    const matchSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No CSC service or PDF form matched "${escapeHtml(state.cscSearch)}".</div>`;
    return;
  }

  grid.innerHTML = filtered.map((s) => {
    const isPdf = f === 'PDF Forms';
    const isTop = !isPdf && s.category === 'Trending Schemes';
    const bm = { id: `${isPdf ? 'pdf' : 'csc'}-${s.rank}`, title: s.name, category: isPdf ? `PDF Form • ${s.category}` : `CSC • ${s.category}`, url: s.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop || isPdf ? 'top' : ''}">${isPdf ? 'PDF' : `#${s.rank}`}</span>
            <span class="mini-tag accent-tag">${escapeHtml(s.category)}</span>
          </div>
          ${starButton(bm)}
        </div>
        <h3 class="card-title">${escapeHtml(s.name)}</h3>
        <p class="card-desc">${escapeHtml(s.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">${isPdf ? 'Download Form PDF ↗' : 'Open Official Portal ↗'}</a>
        </div>
      </article>`;
  }).join('');
}

function renderApps() {
  const grid = $('#apps-grid');
  if (!grid) return;
  const f = state.appsFilter;
  const q = state.appsSearch.trim().toLowerCase();

  const filtered = PC_MAC_APPS.filter((a) => {
    const matchFilter =
      f === 'All' ||
      a.category === f ||
      (f === 'macOS' && /mac/i.test(a.os)) ||
      (f === 'Windows' && /win/i.test(a.os)) ||
      (f === 'Free' && /free/i.test(a.price));
    const matchSearch =
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.desc.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.os.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No desktop apps matched "${escapeHtml(state.appsSearch)}".</div>`;
    return;
  }

  grid.innerHTML = filtered.map((a) => {
    const bm = { id: `app-${a.rank}`, title: a.name, category: `${a.category} • ${a.os}`, url: a.url };
    return `
      <article class="u-card">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge top">${escapeHtml(a.os)}</span>
            <span class="mini-tag accent-tag">${escapeHtml(a.category)}</span>
            <span class="mini-tag">${escapeHtml(a.price)}</span>
          </div>
          ${starButton(bm)}
        </div>
        <h3 class="card-title">${escapeHtml(a.name)}</h3>
        <p class="card-desc">${escapeHtml(a.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer">Official Download ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderShortcuts() {
  const grid = $('#shortcuts-grid');
  if (!grid) return;
  const f = state.shortcutsFilter;
  const list = DIRECT_SHORTCUTS.filter((s) => f === 'All' || s.category === f);
  grid.innerHTML = list.map((s) => {
    const bm = { id: `sc-${s.label}`, title: s.label, category: `Shortcut • ${s.sub}`, url: s.url };
    return `
      <article class="u-card is-top10" style="padding:13px 15px;">
        <div class="card-top" style="margin-bottom:6px;">
          <div class="tag-row">
            <span class="rank-badge top">${s.icon} ${escapeHtml(s.category)}</span>
          </div>
          ${starButton(bm)}
        </div>
        <h3 class="card-title" style="font-size:0.98rem;">${escapeHtml(s.label)}</h3>
        <div class="card-footer" style="margin-top:8px;">
          <a class="card-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">Open Direct ↗</a>
          <span class="mini-tag">${escapeHtml(s.sub)}</span>
        </div>
      </article>`;
  }).join('');
}

function renderGovtIDs() {
  const grid = $('#ids-grid');
  if (!grid) return;
  const q = state.idsSearch.trim().toLowerCase();
  const list = INDIA_GOVT_IDS.filter((idItem) =>
    !q ||
    idItem.name.toLowerCase().includes(q) ||
    idItem.desc.toLowerCase().includes(q) ||
    idItem.category.toLowerCase().includes(q)
  );
  if (!list.length) {
    grid.innerHTML = `<div class="empty-state">No Govt ID matched "${escapeHtml(state.idsSearch)}".</div>`;
    return;
  }
  grid.innerHTML = list.map((g) => {
    const bm = { id: `id-${g.rank}`, title: g.name, category: `Govt ID • ${g.category}`, url: g.url };
    return `
      <article class="u-card ${g.rank <= 6 ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${g.rank <= 6 ? 'top' : ''}">#${g.rank}</span>
            <span class="mini-tag accent-tag">${escapeHtml(g.category)}</span>
          </div>
          ${starButton(bm)}
        </div>
        <h3 class="card-title">${escapeHtml(g.name)}</h3>
        <p class="card-desc">${escapeHtml(g.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(g.url)}" target="_blank" rel="noopener noreferrer">Apply / Manage ID ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderDownloads() {
  const grid = $('#downloads-grid');
  if (!grid) return;
  const f = state.downloadsFilter;
  const list = APP_DOWNLOAD_HUBS.filter((d) => {
    if (f === 'All') return true;
    if (f === 'Open Source') return /open source/i.test(d.category);
    if (f === 'macOS') return /mac/i.test(d.platform);
    if (f === 'Windows PC') return /win/i.test(d.platform);
    return d.platform === f;
  });
  grid.innerHTML = list.map((d) => {
    const bm = { id: `dl-${d.rank}`, title: d.name, category: `Download • ${d.platform}`, url: d.url };
    return `
      <article class="u-card">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge top">${escapeHtml(d.platform)}</span>
            <span class="mini-tag accent-tag">${escapeHtml(d.category)}</span>
          </div>
          ${starButton(bm)}
        </div>
        <h3 class="card-title">${escapeHtml(d.name)}</h3>
        <p class="card-desc">${escapeHtml(d.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(d.url)}" target="_blank" rel="noopener noreferrer">Open Safe Hub ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderJobs() {
  const grid = $('#jobs-grid');
  if (!grid) return;
  const f = state.jobsFilter;
  const q = state.jobsSearch.trim().toLowerCase();

  const list = SARKARI_JOB_PORTALS.filter((j) => {
    const matchFilter =
      f === 'All' ||
      j.category === f ||
      (f === 'Haryana' && /haryana/i.test(j.region));
    const matchSearch =
      !q ||
      j.name.toLowerCase().includes(q) ||
      j.desc.toLowerCase().includes(q) ||
      j.region.toLowerCase().includes(q) ||
      j.category.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state">No exam/job portal matched "${escapeHtml(state.jobsSearch)}".</div>`;
    return;
  }

  grid.innerHTML = list.map((j) => {
    const isTop = j.rank <= 5 || /haryana/i.test(j.region);
    const bm = { id: `job-${j.rank}`, title: j.name, category: `Jobs • ${j.region}`, url: j.url };
    return `
      <article class="u-card ${isTop ? 'is-top10' : ''}">
        <div class="card-top">
          <div class="tag-row">
            <span class="rank-badge ${isTop ? 'top' : ''}">#${j.rank}</span>
            <span class="mini-tag accent-tag">${escapeHtml(j.region)}</span>
            <span class="mini-tag">${escapeHtml(j.category)}</span>
          </div>
          ${starButton(bm)}
        </div>
        <h3 class="card-title">${escapeHtml(j.name)}</h3>
        <p class="card-desc">${escapeHtml(j.desc)}</p>
        <div class="card-footer">
          <a class="card-link" href="${escapeHtml(j.url)}" target="_blank" rel="noopener noreferrer">Check Forms / Results ↗</a>
        </div>
      </article>`;
  }).join('');
}

function renderSafetyAlternatives() {
  const grid = $('#safety-grid');
  if (!grid) return;
  grid.innerHTML = SAFETY_ALTERNATIVES.map((s) => `
    <article class="u-card">
      <div class="card-top">
        <div class="tag-row">
          <span class="rank-badge top">✅ FREE &amp; SAFE</span>
          <span class="mini-tag">${escapeHtml(s.platform)}</span>
        </div>
      </div>
      <div class="mini-tag" style="margin-bottom:8px;width:fit-content;">Instead of: ${escapeHtml(s.paidApp)}</div>
      <h3 class="card-title">${escapeHtml(s.freeAlt)}</h3>
      <p class="card-desc">${escapeHtml(s.desc)}</p>
      <div class="card-footer">
        <a class="card-link" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">Open Safe Free Option ↗</a>
      </div>
    </article>
  `).join('');
}

function renderAll() {
  renderShortcuts();
  renderGitHub();
  renderOTT();
  renderYouTubers();
  renderAI();
  renderTools();
  renderPromptSites();
  renderPromptVault();
  renderIndiaPortals();
  renderCrypto();
  renderMarketPlatforms();
  renderCoding();
  renderCourses();
  renderWorkflows();
  renderMods();
  renderIdeas();
  renderCSC();
  renderApps();
  renderGovtIDs();
  renderDownloads();
  renderJobs();
  renderSafetyAlternatives();
  updateBookmarkCount();
}

// ---------- LIVE DAILY DATA SYNC ----------

async function loadSnapshot() {
  try {
    const res = await fetch('data/live-feed.json', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.topAllTime) && data.topAllTime.length) {
      state.ghAllTime = data.topAllTime;
    }
    if (Array.isArray(data.trending) && data.trending.length) {
      state.ghTrending = data.trending;
    }
    const stamp = data.updatedAt ? new Date(data.updatedAt).toLocaleDateString('en-IN') : 'Daily';
    state.ghSource = `Snapshot • ${stamp}`;
    $('#hero-sync-status').textContent = stamp;
    renderGitHub();
  } catch {
    // Offline fallback stays active
  }
}

async function fetchLiveGitHub(manual = false) {
  const badge = $('#github-source-badge');
  badge.textContent = 'Syncing live...';

  const date30 = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

  try {
    const [topRes, trendRes] = await Promise.all([
      fetch('https://api.github.com/search/repositories?q=stars:>100000&sort=stars&order=desc&per_page=12'),
      fetch(`https://api.github.com/search/repositories?q=created:>${date30}&sort=stars&order=desc&per_page=9`)
    ]);

    if (!topRes.ok || !trendRes.ok) throw new Error('Rate limited');
    const [topJson, trendJson] = await Promise.all([topRes.json(), trendRes.json()]);

    const mapRepo = (r) => ({
      name: r.full_name,
      stars: r.stargazers_count,
      language: r.language || 'Code',
      desc: r.description || 'Trending open-source repository.',
      url: r.html_url
    });

    if (topJson.items?.length) state.ghAllTime = topJson.items.map(mapRepo);
    if (trendJson.items?.length) state.ghTrending = trendJson.items.map(mapRepo);

    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    state.ghSource = `LIVE API • ${now}`;
    $('#hero-sync-status').textContent = `LIVE ${now}`;
    renderGitHub();
    if (manual) showToast('✓ Live GitHub repos refreshed!');
  } catch {
    state.ghSource = 'Cached Snapshot';
    renderGitHub();
    if (manual) showToast('Using cached daily snapshot (API rate limit).');
  }
}

async function fetchLiveCrypto(manual = false) {
  const badge = $('#crypto-source-badge');
  if (badge) badge.textContent = 'Fetching live...';

  try {
    const [usdRes, inrRes] = await Promise.all([
      fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,binancecoin,ripple,dogecoin,cardano,tron&order=market_cap_desc&sparkline=false&price_change_percentage=24h'),
      fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,ripple,dogecoin,cardano,tron&vs_currencies=inr')
    ]);
    if (!usdRes.ok) throw new Error('CoinGecko API error');
    const usdList = await usdRes.json();
    const inrMap = inrRes.ok ? await inrRes.json() : {};

    state.cryptoData = usdList.map((c) => ({
      ...c,
      priceInr: inrMap[c.id]?.inr || null
    }));
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    state.cryptoSource = `LIVE CoinGecko • ${now}`;
    renderCrypto();
    if (manual) showToast('✓ Live crypto prices updated!');
  } catch {
    state.cryptoSource = 'Offline / Rate Limited';
    renderCrypto();
    if (manual) showToast('CoinGecko API temporarily unreachable.');
  }
}

// ---------- GLOBAL COMMAND SEARCH ----------

function buildSearchIndex() {
  const all = [];
  state.ghTrending.forEach((r) => all.push({ title: r.name, sub: `GitHub Trending • ⭐ ${formatStars(r.stars)}`, url: r.url }));
  state.ghAllTime.forEach((r) => all.push({ title: r.name, sub: `GitHub All-Time • ⭐ ${formatStars(r.stars)}`, url: r.url }));
  OTT_PLATFORMS.forEach((o) => all.push({ title: o.name, sub: `OTT #${o.rank} • ${o.category}`, url: o.url }));
  TV_CHANNELS.forEach((c) => all.push({ title: c.name, sub: `TV Channel • ${c.category}`, url: c.url }));
  TOP_YOUTUBERS.forEach((y) => all.push({ title: y.name, sub: `YouTuber #${y.rank} • ${y.subs} • ${y.region}`, url: y.url }));
  TOP_AI_PLATFORMS.forEach((a) => all.push({ title: a.name, sub: `AI #${a.rank} • ${a.category}`, url: a.url }));
  FREE_TOOLS.forEach((t) => all.push({ title: t.name, sub: `Free Tool #${t.rank} • ${t.category}`, url: t.url }));
  PROMPT_SITES.forEach((p) => all.push({ title: p.name, sub: `Prompt Site #${p.rank} • ${p.category}`, url: p.url }));
  MARKET_PLATFORMS.forEach((m) => all.push({ title: m.name, sub: `Market Portal • ${m.category}`, url: m.url }));
  CODING_PLATFORMS.forEach((c) => all.push({ title: c.name, sub: `Coding #${c.rank} • ${c.category}`, url: c.url }));
  FREE_COURSES.forEach((c) => all.push({ title: c.name, sub: `Free Course #${c.rank} • ${c.category}`, url: c.url }));
  WORKFLOW_SITES.forEach((w) => all.push({ title: w.name, sub: `Workflows • ${w.category}`, url: w.url }));
  PC_AND_ANDROID_MODS.forEach((m) => all.push({ title: m.name, sub: `${m.platform} Mod #${m.rank} • ${m.category}`, url: m.url }));
  POWER_IDEAS_50.forEach((g) => all.push({ title: g.name, sub: `Idea #${g.rank} • ${g.category}`, url: g.url }));
  CSC_SERVICES_PORTALS.forEach((s) => all.push({ title: s.name, sub: `CSC Service • ${s.category}`, url: s.url }));
  OFFICIAL_PDF_FORMS.forEach((p) => all.push({ title: p.name, sub: `Official PDF Form • ${p.category}`, url: p.url }));
  PC_MAC_APPS.forEach((a) => all.push({ title: a.name, sub: `${a.os} App • ${a.category} (${a.price})`, url: a.url }));
  DIRECT_SHORTCUTS.forEach((s) => all.push({ title: s.label, sub: `Direct Shortcut • ${s.sub}`, url: s.url }));
  INDIA_GOVT_IDS.forEach((g) => all.push({ title: g.name, sub: `Govt ID • ${g.category}`, url: g.url }));
  APP_DOWNLOAD_HUBS.forEach((d) => all.push({ title: d.name, sub: `Safe Download • ${d.platform}`, url: d.url }));
  SARKARI_JOB_PORTALS.forEach((j) => all.push({ title: j.name, sub: `Sarkari Job/Exam • ${j.region}`, url: j.url }));
  SAFETY_ALTERNATIVES.forEach((s) => all.push({ title: s.freeAlt, sub: `Safe Free Alt for ${s.paidApp}`, url: s.url }));
  CENTRAL_GOVT_PORTALS.forEach((g) => all.push({ title: g.name, sub: `India Central Govt • ${g.category}`, url: g.url }));
  INDIA_STATES_PORTALS.forEach((s) => all.push({ title: `${s.state} — ${s.portalName}`, sub: `${s.type} • ${s.schemes}`, url: s.url }));
  return all;
}

function openSearch() {
  $('#search-modal').hidden = false;
  const input = $('#global-search-input');
  input.value = '';
  renderSearchResults('');
  setTimeout(() => input.focus(), 40);
}

function closeSearch() {
  $('#search-modal').hidden = true;
}

function renderSearchResults(query) {
  const q = query.trim().toLowerCase();
  const idx = buildSearchIndex();
  const hits = q
    ? idx.filter((i) => i.title.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)).slice(0, 30)
    : idx.slice(0, 14);

  $('#global-search-results').innerHTML = hits.length
    ? hits.map((h) => `
      <a class="search-item" href="${escapeHtml(h.url)}" target="_blank" rel="noopener noreferrer">
        <div>
          <strong>${escapeHtml(h.title)}</strong>
          <small>${escapeHtml(h.sub)}</small>
        </div>
        <span>↗</span>
      </a>
    `).join('')
    : `<div class="empty-state">No matches found for "${escapeHtml(query)}"</div>`;
}

// ---------- INTERACTIVE EXTRAS ----------

function startClock() {
  const el = $('#live-clock');
  const tick = () => {
    el.textContent = new Date().toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour12: true
    });
  };
  tick();
  setInterval(tick, 1000);
}

function animateCounters() {
  const counters = $$('.stat-num');
  counters.forEach((el) => {
    const target = Number(el.dataset.target || 0);
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 30));
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = `${target}+`;
        clearInterval(timer);
      } else {
        el.textContent = current;
      }
    }, 28);
  });
}

function initTiltCard() {
  const card = $('#owner-card');
  if (!card || window.matchMedia('(pointer: coarse)').matches) return;
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 11}deg) rotateX(${-y * 11}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
  });
}

function initCanvasParticles() {
  const canvas = $('#bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(48, Math.floor((w * h) / 26000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 0.8
    }));
  }

  function colorRGB() {
    const t = document.documentElement.getAttribute('data-theme');
    if (t === 'cyber') return '6, 182, 212';
    if (t === 'gold') return '245, 158, 11';
    return '225, 29, 72';
  }

  function draw() {
    if (document.hidden) {
      requestAnimationFrame(draw);
      return;
    }
    ctx.clearRect(0, 0, w, h);
    const rgb = colorRGB();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, 0.6)`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${rgb}, ${0.13 * (1 - dist / 130)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  draw();
}

function bindFilterBar(containerSel, stateKey, renderFn, dataAttr = 'filter') {
  const bar = $(containerSel);
  if (!bar) return;
  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    bar.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state[stateKey] = btn.dataset[dataAttr];
    renderFn();
  });
}

// ---------- EVENTS ----------

function initEvents() {
  bindFilterBar('#github-tabs', 'ghTab', renderGitHub, 'ghTab');
  bindFilterBar('#ott-filters', 'ottFilter', renderOTT);
  bindFilterBar('#yt-filters', 'ytFilter', renderYouTubers);
  bindFilterBar('#ai-filters', 'aiFilter', renderAI);
  bindFilterBar('#tools-filters', 'toolFilter', renderTools);
  bindFilterBar('#prompt-site-filters', 'promptSiteFilter', renderPromptSites);
  bindFilterBar('#vault-filters', 'vaultFilter', renderPromptVault);
  bindFilterBar('#india-filters', 'indiaFilter', renderIndiaPortals);
  bindFilterBar('#coding-filters', 'codingFilter', renderCoding);
  bindFilterBar('#courses-filters', 'coursesFilter', renderCourses);
  bindFilterBar('#mods-filters', 'modsFilter', renderMods);
  bindFilterBar('#ideas-filters', 'ideasFilter', renderIdeas);
  bindFilterBar('#csc-filters', 'cscFilter', renderCSC);
  bindFilterBar('#apps-filters', 'appsFilter', renderApps);
  bindFilterBar('#shortcuts-filters', 'shortcutsFilter', renderShortcuts);
  bindFilterBar('#downloads-filters', 'downloadsFilter', renderDownloads);
  bindFilterBar('#jobs-filters', 'jobsFilter', renderJobs);

  $('#jobs-search')?.addEventListener('input', (e) => {
    state.jobsSearch = e.target.value;
    renderJobs();
  });

  $('#ids-search')?.addEventListener('input', (e) => {
    state.idsSearch = e.target.value;
    renderGovtIDs();
  });

  $('#csc-search')?.addEventListener('input', (e) => {
    state.cscSearch = e.target.value;
    renderCSC();
  });
  $('#apps-search')?.addEventListener('input', (e) => {
    state.appsSearch = e.target.value;
    renderApps();
  });

  $('#mods-search')?.addEventListener('input', (e) => {
    state.modsSearch = e.target.value;
    renderMods();
  });
  $('#mods-toggle-btn')?.addEventListener('click', () => {
    state.modsShowAll = !state.modsShowAll;
    renderMods();
  });
  $('#ideas-search')?.addEventListener('input', (e) => {
    state.ideasSearch = e.target.value;
    renderIdeas();
  });
  $('#ideas-toggle-btn')?.addEventListener('click', () => {
    state.ideasShowAll = !state.ideasShowAll;
    renderIdeas();
  });

  $('#refresh-github-btn').addEventListener('click', () => fetchLiveGitHub(true));
  $('#refresh-crypto-btn')?.addEventListener('click', () => fetchLiveCrypto(true));

  $('#yt-search').addEventListener('input', (e) => {
    state.ytSearch = e.target.value;
    renderYouTubers();
  });

  $('#yt-toggle-btn').addEventListener('click', () => {
    state.ytShowAll = !state.ytShowAll;
    renderYouTubers();
  });

  $('#state-search').addEventListener('input', (e) => {
    state.stateSearch = e.target.value;
    renderIndiaPortals();
  });

  // Theme switcher
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
  if (savedTheme && THEMES.includes(savedTheme)) {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }
  $('#theme-cycle-btn').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'crimson';
    const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
    showToast(`Theme switched to ${next.toUpperCase()}`);
  });

  // Search Modal
  $('#open-search-btn').addEventListener('click', openSearch);
  $('#hero-search-trigger').addEventListener('click', openSearch);
  $('#close-search-btn').addEventListener('click', closeSearch);
  $('#search-modal').addEventListener('click', (e) => {
    if (e.target.id === 'search-modal') closeSearch();
  });
  $('#global-search-input').addEventListener('input', (e) => renderSearchResults(e.target.value));

  // Bookmarks Drawer
  $('#open-bookmarks-btn').addEventListener('click', () => {
    renderBookmarksDrawer();
    $('#bookmarks-modal').hidden = false;
  });
  $('#close-bookmarks-btn').addEventListener('click', () => {
    $('#bookmarks-modal').hidden = true;
  });
  $('#bookmarks-modal').addEventListener('click', (e) => {
    if (e.target.id === 'bookmarks-modal') $('#bookmarks-modal').hidden = true;
  });
  $('#clear-bookmarks-btn').addEventListener('click', () => {
    state.bookmarks = [];
    saveBookmarks();
    renderAll();
    renderBookmarksDrawer();
    showToast('Cleared all favorites');
  });

  // Delegated clicks for bookmarks & prompt copy
  document.body.addEventListener('click', (e) => {
    const bmBtn = e.target.closest('[data-bookmark]');
    if (bmBtn) {
      try {
        toggleBookmark(JSON.parse(bmBtn.dataset.bookmark));
      } catch {}
      return;
    }

    const rmBtn = e.target.closest('.remove-bm');
    if (rmBtn) {
      state.bookmarks = state.bookmarks.filter((b) => b.id !== rmBtn.dataset.id);
      saveBookmarks();
      renderAll();
      renderBookmarksDrawer();
      return;
    }

    const copyBtn = e.target.closest('.copy-prompt-btn');
    if (copyBtn) {
      const text = copyBtn.dataset.prompt || '';
      navigator.clipboard?.writeText(text).then(
        () => showToast('📋 Viral prompt copied!'),
        () => showToast('Copy manually from prompt box.')
      );
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      closeSearch();
      $('#bookmarks-modal').hidden = true;
    }
  });
}

// ---------- BOOT ----------
renderAll();
initEvents();
startClock();
animateCounters();
initTiltCard();
initCanvasParticles();
loadSnapshot().then(() => {
  fetchLiveGitHub(false);
  fetchLiveCrypto(false);
});
