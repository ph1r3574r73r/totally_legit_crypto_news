(function () {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");
  const root = document.getElementById("article-root");

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso + "T12:00:00");
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return iso;
    }
  }

  if (!slug) {
    root.innerHTML =
      '<div class="error-state"><p>No article selected.</p><a href="index.html">← Back to home</a></div>';
    return;
  }

  fetch("js/articles.json")
    .then((r) => {
      if (!r.ok) throw new Error("load failed");
      return r.json();
    })
    .then((articles) => {
      const article = articles.find((a) => a.slug === slug);
      if (!article) {
        root.innerHTML =
          '<div class="error-state"><p>Story not found.</p><a href="index.html">← Back to home</a></div>';
        return;
      }

      document.title = article.title + " — Totally Legit Crypto News";

      const bodyHtml = article.paragraphs
        .map((p, i) =>
          i === 0
            ? `<p class="lead">${escapeHtml(p)}</p>`
            : `<p>${escapeHtml(p)}</p>`
        )
        .join("");

      root.innerHTML = `
        <header class="article-hero">
          <a class="back-link" href="index.html">← All stories</a>
          <h1>${escapeHtml(article.title)}</h1>
          <div class="article-meta-bar">
            <span class="category">${escapeHtml(article.category)}</span>
            <time datetime="${escapeHtml(article.date)}">${formatDate(article.date)}</time>
            <span>By ${escapeHtml(article.author)}</span>
          </div>
        </header>
        <div class="article-content">
          <div class="article-thumb-large" aria-hidden="true">${escapeHtml(article.emoji)}</div>
          <div class="article-body">${bodyHtml}</div>
          <p class="disclaimer">Nothing here is financial advice, legal advice, or advice you should repeat to your accountant without laughing first.</p>
        </div>`;
    })
    .catch(() => {
      root.innerHTML =
        '<div class="error-state"><p>Could not load story data.</p><a href="index.html">← Back to home</a></div>';
    });
})();
