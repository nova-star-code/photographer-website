import { marked } from "https://esm.sh/marked@13";

const dateFmt = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

function fmtDate(iso) {
  return dateFmt.format(new Date(iso));
}

function escape(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cardHTML(a, { active = false, linkTo = null } = {}) {
  const isLink = linkTo !== null;
  const href = isLink ? escape(linkTo) : "#article";
  const dataAttr = isLink ? "" : ` data-slug="${escape(a.slug)}"`;
  return `
    <a class="article-card${active ? " is-active" : ""}"${dataAttr} href="${href}">
      <div class="article-card__cover" style="background-image: url('${escape(a.cover)}')"></div>
      <div class="article-card__body">
        <div class="article-card__meta">
          <span class="article-card__category">${escape(a.category)}</span>
          <span class="article-card__dot" aria-hidden="true"></span>
          <time datetime="${escape(a.date)}">${fmtDate(a.date)}</time>
        </div>
        <h3 class="article-card__title">${escape(a.title)}</h3>
        <p class="article-card__lede">${escape(a.lede)}</p>
        <span class="article-card__readtime">${escape(a.readTime)}</span>
      </div>
    </a>
  `;
}

async function loadIndex() {
  const res = await fetch("./articles/articles.json");
  if (!res.ok) throw new Error(`articles.json: ${res.status}`);
  return (await res.json()).articles;
}

async function loadArticle(slug) {
  const res = await fetch(`./articles/${slug}.md`);
  if (!res.ok) throw new Error(`${slug}.md: ${res.status}`);
  return await res.text();
}

function errorBlock(file = "this page") {
  return `
    <div class="article-error">
      <p>Could not load articles.</p>
      <p>If you're opening <code>${file}</code> directly (file://), browsers block <code>fetch()</code> for local files.</p>
      <p>Run a local server from this folder:</p>
      <p><code>python3 -m http.server</code></p>
    </div>
  `;
}

// ---- Full journal-page mode ---------------------------------------------
async function setupJournalMode(listEl, featuredEl) {
  function renderList(articles, activeSlug) {
    listEl.innerHTML = articles
      .map((a) => cardHTML(a, { active: a.slug === activeSlug }))
      .join("");
  }

  function renderFeatured(meta, body) {
    featuredEl.innerHTML = `
      <article class="article">
        <header class="article__head">
          <div class="article__meta">
            <span class="article__category">${escape(meta.category)}</span>
            <span class="article__dot" aria-hidden="true"></span>
            <time class="article__date" datetime="${escape(meta.date)}">${fmtDate(meta.date)}</time>
            <span class="article__dot" aria-hidden="true"></span>
            <span class="article__readtime">${escape(meta.readTime)}</span>
          </div>
          <h2 class="article__title">${escape(meta.title)}</h2>
          <p class="article__lede">${escape(meta.lede)}</p>
        </header>
        <div class="article__body">${marked.parse(body)}</div>
      </article>
    `;
  }

  async function showArticle(meta, articles, { updateHash = true } = {}) {
    const md = await loadArticle(meta.slug);
    renderFeatured(meta, md);
    renderList(articles, meta.slug);
    if (updateHash && history.replaceState) {
      history.replaceState(null, "", `#${meta.slug}`);
    }
  }

  try {
    const articles = await loadIndex();
    if (!articles.length) {
      featuredEl.innerHTML = `<div class="article-error">No articles found.</div>`;
      return;
    }

    // Hash-based deep linking — open the requested article on load
    const hash = location.hash.replace(/^#/, "");
    const initialMeta = articles.find((a) => a.slug === hash) || articles[0];
    await showArticle(initialMeta, articles, { updateHash: false });

    listEl.addEventListener("click", async (e) => {
      const card = e.target.closest(".article-card");
      if (!card || !card.dataset.slug) return;
      e.preventDefault();
      const slug = card.dataset.slug;
      const meta = articles.find((a) => a.slug === slug);
      if (!meta) return;
      await showArticle(meta, articles);
      featuredEl.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    window.addEventListener("hashchange", async () => {
      const slug = location.hash.replace(/^#/, "");
      const meta = articles.find((a) => a.slug === slug);
      if (meta) await showArticle(meta, articles, { updateHash: false });
    });
  } catch (err) {
    console.error(err);
    featuredEl.innerHTML = errorBlock("journal.html");
  }
}

// ---- Home-page preview mode (3 cards linking to journal.html) -----------
async function setupPreviewMode(previewListEl, count = 3) {
  try {
    const articles = await loadIndex();
    previewListEl.innerHTML = articles
      .slice(0, count)
      .map((a) => cardHTML(a, { linkTo: `./journal.html#${a.slug}` }))
      .join("");
  } catch (err) {
    console.error(err);
    previewListEl.innerHTML = errorBlock("index.html");
  }
}

// ---- Bootstrap ----------------------------------------------------------
const fullListEl = document.getElementById("article-list");
const featuredEl = document.getElementById("article-featured");
const previewListEl = document.getElementById("recent-writing-list");

if (fullListEl && featuredEl) {
  setupJournalMode(fullListEl, featuredEl);
} else if (previewListEl) {
  setupPreviewMode(previewListEl, 3);
}
