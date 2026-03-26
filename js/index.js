(function () {
  const grid = document.getElementById("article-grid");
  const filtersEl = document.getElementById("filters");
  const countEl = document.getElementById("article-count");

  function articlePath(slug) {
    return "article.html?slug=" + encodeURIComponent(slug);
  }

  function renderCards(articles, category) {
    const list =
      category === "all"
        ? articles
        : articles.filter((a) => a.category === category);

    if (countEl) countEl.textContent = list.length + " stories";

    grid.innerHTML = list
      .map(
        (a) => `
      <article class="card" data-category="${escapeAttr(a.category)}">
        <div class="card-thumb" aria-hidden="true">${a.emoji}</div>
        <div class="card-body">
          <div class="card-meta">
            <span class="card-category">${escapeHtml(a.category)}</span>
            <time datetime="${escapeAttr(a.date)}">${formatDate(a.date)}</time>
          </div>
          <h2><a href="${articlePath(a.slug)}">${escapeHtml(a.title)}</a></h2>
          <p class="card-excerpt">${escapeHtml(a.excerpt)}</p>
          <a class="read-more" href="${articlePath(a.slug)}">Read story →</a>
        </div>
      </article>`
      )
      .join("");
  }

  function escapeHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function escapeAttr(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso + "T12:00:00");
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return iso;
    }
  }

  fetch("js/articles.json")
    .then((r) => {
      if (!r.ok) throw new Error("Failed to load articles");
      return r.json();
    })
    .then((articles) => {
      articles.sort((a, b) => (a.date < b.date ? 1 : -1));

      const categories = ["all", ...new Set(articles.map((a) => a.category))];
      let active = "all";

      filtersEl.innerHTML = categories
        .map((c) => {
          const label = c === "all" ? "All" : c;
          return `<button type="button" class="filter-btn${c === "all" ? " active" : ""}" data-cat="${escapeAttr(c)}">${escapeHtml(label)}</button>`;
        })
        .join("");

      filtersEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-btn");
        if (!btn) return;
        active = btn.getAttribute("data-cat") || "all";
        filtersEl.querySelectorAll(".filter-btn").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderCards(articles, active);
      });

      renderCards(articles, active);
    })
    .catch(() => {
      grid.innerHTML =
        '<p class="error-state">Could not load stories. Serve this folder over HTTP (e.g. <code>python3 -m http.server</code>) or open from GitHub Pages.</p>';
    });
})();
