/* app.js — shared logic for the g3tr0 blog (no framework, vanilla JS).
   Loaded after i18n.js on every page. Single source of truth for:
   article metadata, clean-URL helpers, card building and markdown rendering. */

// Where the site is mounted, detected at runtime from this script's own URL.
// app.js is loaded relatively (<script src="app.js">), so its resolved URL is
//   https://getro.me/app.js              -> BASE https://getro.me/        (apex domain)
//   https://g3tr0.github.io/page/app.js  -> BASE https://g3tr0.github.io/page/  (project page)
// This makes every path below work in BOTH places with zero configuration.
const BASE = (function () {
    const s = document.currentScript || document.querySelector('script[src$="app.js"]');
    return s ? s.src.replace(/app\.js(?:\?.*)?$/, '') : '/';
})();
// The path portion only (e.g. "/" or "/page/"), used by the 404 router to
// strip the mount prefix before reading the article slug.
const BASE_PATH = (function () {
    try { return new URL(BASE).pathname; } catch (e) { return '/'; }
})();

/* ---------------- theme ---------------- */
function toggleTheme() {
    const icon = document.getElementById('theme-icon');
    if (document.body.getAttribute('data-theme') === 'dark') {
        document.body.removeAttribute('data-theme');
        if (icon) icon.className = 'fas fa-moon';
        localStorage.setItem('theme', 'light');
    } else {
        document.body.setAttribute('data-theme', 'dark');
        if (icon) icon.className = 'fas fa-sun';
        localStorage.setItem('theme', 'dark');
    }
}

/* ---------------- article index ----------------
   index.json is the single source of truth for listings, so the home and
   archive pages need exactly ONE fetch — no more downloading every .md just
   to read a title. Entries are sorted newest-first by ISO date. */
let ARTICLE_INDEX = null;

async function loadIndex() {
    if (ARTICLE_INDEX) return ARTICLE_INDEX;
    const res = await fetch(BASE + 'articles/index.json');
    if (!res.ok) throw new Error('index unavailable');
    const data = await res.json();
    const list = (data.articles || []).map(normalizeEntry);
    list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    ARTICLE_INDEX = list;
    return list;
}

// Tolerate the legacy index format (array of "slug.md" strings).
function normalizeEntry(e) {
    if (typeof e === 'string') {
        const slug = e.replace(/\.md$/, '');
        return { slug, date: '', tag: 'WEB', title: slug, readTime: '' };
    }
    return e;
}

// Pick a per-language value from a {en, pt} object (or a plain string).
function pick(field, lang) {
    if (field == null) return '';
    if (typeof field === 'string') return field;
    return field[lang] || field.en || field.pt || Object.values(field)[0] || '';
}

function articleTitle(a, lang) {
    const title = pick(a.title, lang);
    if (title) return title;
    return a.slug.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function articleReadTime(a, lang) {
    return pick(a.readTime, lang);
}

// ISO date (YYYY-MM-DD) -> localized display string. Falls back to raw input.
function formatDate(iso, lang) {
    if (!iso) return '';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return iso;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    try {
        return new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : 'en-US',
            { year: 'numeric', month: 'long', day: '2-digit', timeZone: 'UTC' }).format(d);
    } catch (e) {
        return iso;
    }
}

/* ---------------- clean URLs ---------------- */
function articleUrl(slug) {
    return BASE + encodeURIComponent(slug);
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c =>
        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function buildCard(a, opts = {}) {
    const lang = getLang();
    const title = escapeHtml(articleTitle(a, lang));
    const date = escapeHtml(formatDate(a.date, lang));
    const tag = escapeHtml(a.tag || 'WEB');
    const rt = escapeHtml(articleReadTime(a, lang));
    const badge = opts.isNew ? ` · ${escapeHtml(t('new_badge'))}` : '';
    return `
        <a href="${articleUrl(a.slug)}" class="article-card${opts.isNew ? ' is-new' : ''}" data-slug="${escapeHtml(a.slug)}">
            <div class="card-header">
                <span class="card-header-tag">${tag}${badge}</span>
                <span class="card-header-date">${date}</span>
            </div>
            <div class="card-body">
                <div class="card-title">${title}</div>
                <div class="card-footer">
                    <div class="card-meta">
                        ${rt ? `<span><i class="fas fa-clock"></i> ${rt}</span>` : ''}
                    </div>
                    <span class="card-read">${escapeHtml(t('article_card_read'))} <span class="arrow"><i class="fas fa-arrow-right"></i></span></span>
                </div>
            </div>
        </a>`;
}

/* ---------------- markdown loading / rendering ---------------- */
async function fetchArticleText(slug) {
    const lang = getLang();
    const fallback = lang === 'en' ? 'pt' : 'en';
    let r = await fetch(`${BASE}articles/${lang}/${slug}.md`);
    if (!r.ok) r = await fetch(`${BASE}articles/${fallback}/${slug}.md`);
    if (!r.ok) return null;
    return r.text();
}

function parseFrontmatter(content) {
    const lines = content.split('\n');
    let fm = {}, start = 0;
    if (lines[0] === '---') {
        let i = 1;
        while (i < lines.length && lines[i] !== '---') {
            const line = lines[i].trim();
            const idx = line.indexOf(':');
            if (idx > -1) {
                const key = line.slice(0, idx).trim();
                const val = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
                fm[key] = val;
            }
            i++;
        }
        start = i + 1;
    }
    return { fm, body: lines.slice(start).join('\n') };
}

// Render markdown into a mount element. Output is sanitized with DOMPurify
// when available (defense-in-depth against stored XSS in article content).
function renderMarkdown(body, mountEl) {
    marked.setOptions({
        highlight: (code, lang) => {
            if (lang && hljs.getLanguage(lang)) {
                try { return hljs.highlight(code, { language: lang }).value; } catch (e) {}
            }
            return hljs.highlightAuto(code).value;
        }
    });

    const html = marked.parse(body);
    mountEl.innerHTML = window.DOMPurify ? DOMPurify.sanitize(html) : html;

    // Markdown uses paths relative to the site root ("articles/images/..").
    // Pin them to BASE so they resolve no matter how deep the clean URL is.
    mountEl.querySelectorAll('img[src]').forEach(img => {
        const raw = img.getAttribute('src');
        if (/^articles\//.test(raw)) img.setAttribute('src', BASE + raw);
    });

    if (window.hljs) hljs.highlightAll();
}

/* ---------------- table of contents (article view) ---------------- */
function buildTOC() {
    const content = document.getElementById('article-content');
    const tocList = document.getElementById('toc-list');
    const toc = document.getElementById('toc');
    if (!content || !tocList || !toc) return;

    tocList.innerHTML = '';
    const headings = content.querySelectorAll('h1, h2, h3');

    if (headings.length === 0) { toc.style.display = 'none'; return; }
    toc.style.display = '';

    let lockedIndex = null;

    headings.forEach((heading, i) => {
        const id = 'heading-' + i;
        heading.id = id;

        const li = document.createElement('li');
        const a = document.createElement('a');
        a.className = 'toc-link';
        a.href = '#' + id;
        a.textContent = heading.textContent;
        a.dataset.level = heading.tagName.replace('H', '');

        a.addEventListener('click', (e) => {
            e.preventDefault();
            lockedIndex = i;
            tocLinks.forEach((l, j) => l.classList.toggle('active', j === i));
            heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        li.appendChild(a);
        tocList.appendChild(li);
    });

    const tocLinks = tocList.querySelectorAll('.toc-link');
    let ticking = false;

    function clearLock() { lockedIndex = null; }
    window.addEventListener('wheel', clearLock, { passive: true });
    window.addEventListener('touchstart', clearLock, { passive: true });
    window.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) clearLock();
    });

    function updateActive() {
        if (lockedIndex !== null) {
            tocLinks.forEach((link, i) => link.classList.toggle('active', i === lockedIndex));
            ticking = false;
            return;
        }
        let current = null;
        headings.forEach((h, i) => {
            if (h.getBoundingClientRect().top <= 80) current = i;
        });
        const scrollBottom = window.innerHeight + window.scrollY;
        const atBottom = scrollBottom >= document.documentElement.scrollHeight - 2;
        if (atBottom) current = headings.length - 1;
        else if (current === null) current = 0;

        tocLinks.forEach((link, i) => link.classList.toggle('active', i === current));
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) { requestAnimationFrame(updateActive); ticking = true; }
    }, { passive: true });

    updateActive();
}
