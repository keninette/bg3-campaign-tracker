import { normalize } from "../lib/normalize";
import { find, fold, highlight, snippet } from "../lib/search-text";

const search = document.querySelector<HTMLInputElement>("#spell-search");
const empty = document.querySelector<HTMLElement>("#spell-empty");
const groups = document.querySelectorAll<HTMLElement>("[data-group]");

const spells = [...document.querySelectorAll<HTMLElement>("[data-entry]")].map((spell) => {
  const name = spell.querySelector<HTMLElement>("[data-name]")!;
  // Only in the details, and only when it differs from the french name.
  const nameEn = spell.querySelector<HTMLElement>("[data-name-en]");
  return {
    spell,
    name,
    nameText: fold(name.textContent ?? ""),
    nameEn,
    nameEnText: fold(nameEn?.textContent ?? ""),
    excerpt: spell.querySelector<HTMLElement>(".spell-snippet")!,
    description: fold(spell.querySelector("[data-description]")?.textContent ?? ""),
  };
});

function filter() {
  const query = normalize(search?.value.trim() ?? "");
  for (const { spell, name, nameText, nameEn, nameEnText, excerpt, description } of spells) {
    const inName = query ? find(nameText, query) : null;
    const inNameEn = query && nameEn ? find(nameEnText, query) : null;
    const inDescription = query && !inName && !inNameEn ? find(description, query) : null;
    spell.hidden = Boolean(query) && !inName && !inNameEn && !inDescription;

    name.replaceChildren(...highlight(nameText.text, inName));
    nameEn?.replaceChildren(...highlight(nameEnText.text, inNameEn));

    // The excerpt says why a closed spell matched when its french name doesn't; CSS hides it
    // once the spell is open.
    const why = inName
      ? []
      : inNameEn
        ? highlight(nameEnText.text, inNameEn)
        : inDescription
          ? snippet(description.text, inDescription)
          : [];
    excerpt.hidden = why.length === 0;
    excerpt.lang = inNameEn ? "en" : "";
    excerpt.replaceChildren(...why);
  }

  let visible = 0;
  groups.forEach((group) => {
    const groupVisible = group.querySelectorAll("[data-entry]:not([hidden])").length;
    group.hidden = groupVisible === 0;
    visible += groupVisible;
  });
  if (empty) empty.hidden = visible > 0;
}

search?.addEventListener("input", filter);
