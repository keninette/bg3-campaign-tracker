import { normalize } from "../lib/normalize";
import { find, fold, highlight, snippet } from "../lib/search-text";

const index = document.querySelector<HTMLElement>("#lore-index");
const search = document.querySelector<HTMLInputElement>("#lore-search");
const empty = document.querySelector<HTMLElement>("#lore-empty");
const articles = document.querySelectorAll<HTMLElement>(".lore-article");
const groups = document.querySelectorAll<HTMLElement>("[data-group]");

// The page's own crumb, e.g. "Lore", becomes a link back to the index while an entry is open,
// followed by the entry's title.
const crumbs = document.querySelector(".breadcrumb ol");
const pageCrumb = crumbs?.lastElementChild;
const pageLabel = pageCrumb?.textContent ?? "";

function crumb(label: string, href?: string): HTMLElement {
  const element = document.createElement(href ? "a" : "span");
  element.textContent = label;
  if (href) element.setAttribute("href", href);
  else element.setAttribute("aria-current", "page");
  return element;
}

function updateBreadcrumb(open: HTMLElement | undefined) {
  if (!crumbs || !pageCrumb) return;
  while (pageCrumb.nextElementSibling) pageCrumb.nextElementSibling.remove();
  pageCrumb.replaceChildren(open ? crumb(pageLabel, "#") : crumb(pageLabel));
  if (open) {
    const item = document.createElement("li");
    item.append(crumb(open.querySelector(".chapter-label")?.textContent ?? open.id));
    crumbs.append(item);
  }
}

// The hash selects the open entry; no hash shows the index.
function showFromHash() {
  let id = location.hash.slice(1);
  // A malformed escape such as "#100%" is used as is rather than breaking navigation.
  try {
    id = decodeURIComponent(id);
  } catch {}
  let open: HTMLElement | undefined;
  articles.forEach((article) => {
    article.hidden = article.id !== id;
    if (!article.hidden) open = article;
  });
  if (index) index.hidden = Boolean(open);
  updateBreadcrumb(open);
  document.querySelector(".book-page")?.scrollTo({ top: 0 });
}

const items = [...document.querySelectorAll<HTMLElement>("[data-entry]")].map((item) => {
  const body = document.getElementById(item.dataset.entry ?? "")?.querySelector(".chapter-body");
  const link = item.querySelector("a")!;
  return {
    item,
    link,
    excerpt: item.querySelector<HTMLElement>(".lore-snippet")!,
    title: fold(link.textContent ?? ""),
    body: fold((body?.textContent ?? "").replace(/\s+/g, " ").trim()),
  };
});

function filter() {
  const query = normalize(search?.value.trim() ?? "");
  for (const { item, link, excerpt, title, body } of items) {
    const inTitle = query ? find(title, query) : null;
    const inBody = query && !inTitle ? find(body, query) : null;
    item.hidden = Boolean(query) && !inTitle && !inBody;

    link.replaceChildren(...highlight(title.text, inTitle));
    excerpt.hidden = !inBody;
    excerpt.replaceChildren(...(inBody ? snippet(body.text, inBody) : []));
  }

  let visible = 0;
  groups.forEach((group) => {
    const groupVisible = group.querySelectorAll("[data-entry]:not([hidden])").length;
    group.hidden = groupVisible === 0;
    visible += groupVisible;
  });
  if (empty) empty.hidden = visible > 0;
}

window.addEventListener("hashchange", showFromHash);
search?.addEventListener("input", filter);
showFromHash();
