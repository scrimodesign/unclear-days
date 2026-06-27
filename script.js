const dateTarget = document.querySelector("#today-date");
const timeTarget = document.querySelector("#today-time");
const subscribeButton = document.querySelector("#subscribe-button");
const emailInput = document.querySelector("#email");
const subscribeStatus = document.querySelector("#subscribe-status");
const homePosts = document.querySelector("#home-posts");
const journalPosts = document.querySelector("#journal-posts");
const recentPosts = document.querySelector("#recent-posts");
const archivePosts = document.querySelector("#archive-posts");
const postDetail = document.querySelector("#post-detail");
const pages = [...document.querySelectorAll(".page")];
const navLinks = [...document.querySelectorAll(".side-nav a")];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getPosts() {
  return typeof POSTS !== "undefined" && Array.isArray(POSTS) ? POSTS : [];
}

function getPostRoute(post) {
  return `#post-${post.id}`;
}

function getPostFromRoute(route) {
  if (!route.startsWith("post-")) {
    return null;
  }

  const postId = route.replace("post-", "");
  return getPosts().find((post) => post.id === postId) || null;
}

function getMonthKey(post) {
  const parts = post.date.split(" ");
  return `${parts[0]} ${parts[2] || ""}`.trim();
}

function renderPostEntry(post, options = {}) {
  const image = post.image
    ? `<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}">`
    : "";
  const kicker = options.featured ? '<p class="kicker">new entry</p>' : "";

  return `
    <article class="entry${options.featured ? " featured" : ""}${post.image ? "" : " no-image"}">
      ${image}
      <div class="entry-copy">
        ${kicker}
        <h2>${escapeHtml(post.title)}</h2>
        <p>${escapeHtml(post.excerpt)}</p>
        <div class="entry-meta">
          <span>${escapeHtml(post.date)} &middot; ${escapeHtml(post.category)}</span>
          <a href="${getPostRoute(post)}">read more -&gt;</a>
        </div>
      </div>
    </article>
  `;
}

function renderRecentPosts() {
  if (!recentPosts) {
    return;
  }

  recentPosts.innerHTML = getPosts()
    .slice(0, 5)
    .map((post) => `<li><a href="${getPostRoute(post)}">${escapeHtml(post.title)}</a></li>`)
    .join("");
}

function renderPostLists() {
  const posts = getPosts();

  if (homePosts) {
    homePosts.innerHTML = posts
      .slice(0, 3)
      .map((post, index) => renderPostEntry(post, { featured: index === 0 }))
      .join("");
  }

  if (journalPosts) {
    journalPosts.innerHTML = posts.map((post) => renderPostEntry(post)).join("");
  }

  renderRecentPosts();
}

function renderArchive() {
  if (!archivePosts) {
    return;
  }

  const groupedPosts = getPosts().reduce((groups, post) => {
    const month = getMonthKey(post);
    groups[month] = groups[month] || [];
    groups[month].push(post);
    return groups;
  }, {});

  archivePosts.innerHTML = Object.entries(groupedPosts)
    .map(([month, posts]) => `
      <div class="archive-month">
        <h2>${escapeHtml(month)}</h2>
        <ul>
          ${posts.map((post) => `<li><a href="${getPostRoute(post)}">${escapeHtml(post.title)}</a></li>`).join("")}
        </ul>
      </div>
    `)
    .join("");
}

function renderPost(post) {
  if (!postDetail || !post) {
    return;
  }

  const image = post.image
    ? `<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}">`
    : "";
  const body = post.body
    .split(/\n\s*\n/)
    .map((paragraph) => `<p>${escapeHtml(paragraph.trim())}</p>`)
    .join("");

  postDetail.innerHTML = `
    <a class="text-link" href="#journal">&lt;- back to journal</a>
    ${image}
    <p class="kicker">${escapeHtml(post.date)} &middot; ${escapeHtml(post.category)}</p>
    <h1>${escapeHtml(post.title)}</h1>
    ${body}
  `;
}

function renderContent() {
  renderPostLists();
  renderArchive();
}

function formatDateTime() {
  if (!dateTarget || !timeTarget) {
    return;
  }

  const now = new Date();
  const date = now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).toLowerCase();
  const time = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).toLowerCase();

  dateTarget.textContent = date;
  timeTarget.textContent = time;
}

function getRouteFromHash() {
  const hash = window.location.hash.replace("#", "");
  return hash || "home";
}

function getVisibleRoute(route) {
  if (getPostFromRoute(route)) {
    return "post";
  }

  return document.getElementById(route) ? route : "home";
}

function getActiveNavRoute(route) {
  if (route === "post") {
    return "journal";
  }

  return navLinks.some((link) => link.getAttribute("href") === `#${route}`) ? route : "home";
}

function renderRoute() {
  const requestedRoute = getRouteFromHash();
  const post = getPostFromRoute(requestedRoute);
  const route = getVisibleRoute(requestedRoute);
  const activeNavRoute = getActiveNavRoute(route);

  if (route === "post") {
    renderPost(post);
  }

  pages.forEach((page) => {
    page.classList.toggle("active", page.id === route);
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeNavRoute}`);
  });

  if (route === "home" && requestedRoute !== "home") {
    window.location.hash = "home";
    return;
  }

  window.scrollTo({ top: 0, behavior: "auto" });
}

function navigateToHash(hash) {
  const nextHash = hash || "#home";

  if (window.location.hash === nextHash) {
    renderRoute();
    return;
  }

  window.location.hash = nextHash;
}

function handleInternalLinkClick(event) {
  const link = event.target.closest('a[href^="#"]');

  if (!link) {
    return;
  }

  const hash = link.getAttribute("href");
  const route = hash.replace("#", "");

  if (!document.getElementById(route) && !getPostFromRoute(route)) {
    return;
  }

  event.preventDefault();
  navigateToHash(hash);
}

function handleSubscribe() {
  const email = emailInput.value.trim();

  if (!email) {
    subscribeStatus.textContent = "add an email first.";
    return;
  }

  subscribeStatus.textContent = "saved for the next note.";
  emailInput.value = "";
}

renderContent();
document.addEventListener("click", handleInternalLinkClick);
window.addEventListener("hashchange", renderRoute);

if (subscribeButton) {
  subscribeButton.addEventListener("click", handleSubscribe);
}

if (!window.location.hash) {
  window.location.hash = "home";
} else {
  renderRoute();
}

formatDateTime();
setInterval(formatDateTime, 30000);
