import { glossaryCategories, glossaryTerms, siteIndex } from "../../data/glossary.js";
import { hasRequiredElements } from "../required-elements.js";

const ALL_CATEGORY = "全部主題";

function makeTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

function normalizeSearch(value) {
  return value.toLocaleLowerCase("zh-Hant").replace(/\s+/g, " ").trim();
}

function renderCategoryButtons(container, onCategorySelect) {
  const categories = [ALL_CATEGORY, ...glossaryCategories];
  const counts = new Map(
    glossaryCategories.map((category) => [
      category,
      glossaryTerms.filter((term) => term.category === category).length,
    ]),
  );

  categories.forEach((category) => {
    const count = category === ALL_CATEGORY ? glossaryTerms.length : counts.get(category);
    const button = document.createElement("button");
    button.className = "glossary-category-button";
    button.type = "button";
    button.dataset.category = category;
    button.setAttribute("aria-pressed", String(category === ALL_CATEGORY));
    button.setAttribute("aria-label", `${category}，${count} 個名詞`);
    button.append(document.createTextNode(category));
    const countLabel = makeTextElement("span", "glossary-category-count", ` ${count}`);
    countLabel.setAttribute("aria-hidden", "true");
    button.append(countLabel);
    button.addEventListener("click", () => onCategorySelect(category));
    container.append(button);
  });
}

function renderTerm(term) {
  const article = document.createElement("article");
  article.className = "glossary-entry";
  article.id = `term-${term.id}`;
  article.dataset.termId = term.id;

  const head = document.createElement("div");
  head.className = "glossary-entry-head";

  const heading = document.createElement("h3");
  heading.append(makeTextElement("span", "glossary-entry-title", term.term));
  const english = makeTextElement("span", "glossary-entry-english", term.english);
  english.lang = "en";
  heading.append(english);
  head.append(heading);
  head.append(makeTextElement("span", "glossary-entry-category", term.category));
  article.append(head);

  article.append(
    makeTextElement("p", "glossary-entry-definition", term.definition),
  );

  const context = document.createElement("p");
  context.className = "glossary-entry-context";
  context.append(makeTextElement("strong", "", "實務連結："));
  context.append(document.createTextNode(term.context));
  article.append(context);

  const link = makeTextElement(
    "a",
    "glossary-entry-link",
    `查看相關章節：${term.linkLabel}`,
  );
  link.href = term.href;
  article.append(link);

  return article;
}

function renderPageIndex(container) {
  const groups = new Map();
  siteIndex.forEach((page) => {
    if (!groups.has(page.stage)) groups.set(page.stage, []);
    groups.get(page.stage).push(page);
  });

  const fragment = document.createDocumentFragment();
  groups.forEach((pages, stage) => {
    const section = document.createElement("section");
    section.className = "page-index-group";
    const heading = makeTextElement("h3", "", stage);
    section.append(heading);

    const list = document.createElement("ul");
    list.className = "page-index-list";
    pages.forEach((page) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.className = "page-index-link";
      link.href = page.href;
      link.dataset.section = page.sectionId;
      link.append(makeTextElement("strong", "", page.title));
      link.append(makeTextElement("span", "", page.description));
      item.append(link);
      list.append(item);
    });
    section.append(list);
    fragment.append(section);
  });

  container.replaceChildren(fragment);
}

export function initGlossary() {
  if (
    !hasRequiredElements(document, "專業名詞表", [
      "glossary-total",
      "glossary-search",
      "glossary-clear",
      "glossary-categories",
      "glossary-result-count",
      "glossary-terms",
      "glossary-empty",
      "page-index-groups",
    ])
  ) {
    return;
  }

  const total = document.getElementById("glossary-total");
  const search = document.getElementById("glossary-search");
  const clear = document.getElementById("glossary-clear");
  const categories = document.getElementById("glossary-categories");
  const resultCount = document.getElementById("glossary-result-count");
  const results = document.getElementById("glossary-terms");
  const empty = document.getElementById("glossary-empty");

  total.textContent = String(glossaryTerms.length);
  renderPageIndex(document.getElementById("page-index-groups"));

  let activeCategory = ALL_CATEGORY;

  const renderResults = () => {
    const query = normalizeSearch(search.value);
    const visibleTerms = glossaryTerms.filter((term) => {
      if (activeCategory !== ALL_CATEGORY && term.category !== activeCategory) {
        return false;
      }
      if (!query) return true;
      const searchableText = normalizeSearch(
        [term.term, term.english, term.category, term.definition, term.context, ...term.aliases].join(" "),
      );
      return searchableText.includes(query);
    });

    const fragment = document.createDocumentFragment();
    visibleTerms.forEach((term) => fragment.append(renderTerm(term)));
    results.replaceChildren(fragment);
    empty.hidden = visibleTerms.length > 0;
    resultCount.textContent = `顯示 ${visibleTerms.length} / ${glossaryTerms.length} 個名詞`;
  };

  renderCategoryButtons(categories, (category) => {
    activeCategory = category;
    categories.querySelectorAll(".glossary-category-button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.category === category));
    });
    renderResults();
  });

  search.addEventListener("input", renderResults);
  clear.addEventListener("click", () => {
    search.value = "";
    activeCategory = ALL_CATEGORY;
    categories.querySelectorAll(".glossary-category-button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.category === ALL_CATEGORY));
    });
    renderResults();
    search.focus();
  });

  renderResults();
}
