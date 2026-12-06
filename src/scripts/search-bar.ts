// Shows the clear button while there is text, and clears on click or Escape.
// Clearing fires an `input` event, so the page reacts to it like to typing. Filters in
// the bar's slot send a `filter-change` event instead.
// The bar is sticky (search-bar.css) and transparent, so the parchment stays the same:
// what scrolls under it fades out instead of being covered.
class SearchBar extends HTMLElement {
  connectedCallback() {
    const input = this.querySelector("input")!;
    const clear = this.querySelector<HTMLButtonElement>(".search-bar-clear")!;
    const page = this.closest<HTMLElement>(".book-page");
    const list = this.parentElement;

    const update = () => (clear.hidden = !input.value);
    const reset = () => {
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    };

    // Once the bar is stuck at the top of the scrolled page, typing scrolls back to where
    // the list starts, so the results are right under the bar rather than above it.
    const showResults = () => {
      if (!page || !list) return;
      const offset = list.getBoundingClientRect().top - page.getBoundingClientRect().top;
      if (offset < 0) page.scrollTop += offset;
    };

    // Masks what follows the bar (the letter groups...) from their top down to the bar's
    // bottom, with a short fade below it.
    const FADE = 12;
    let frame = 0;
    const hideUnderBar = () => {
      frame = 0;
      const bottom = this.getBoundingClientRect().bottom;
      const items: HTMLElement[] = [];
      for (let item = this.nextElementSibling; item; item = item.nextElementSibling) {
        if (item instanceof HTMLElement) items.push(item);
      }
      // Reads every position before writing any mask, so the layout is computed once.
      const cuts = items.map((item) => bottom - item.getBoundingClientRect().top);
      items.forEach((item, i) => {
        const cut = cuts[i];
        const mask =
          cut > -FADE ? `linear-gradient(transparent ${cut}px, #000 ${cut + FADE}px)` : "";
        item.style.maskImage = mask;
        item.style.webkitMaskImage = mask;
      });
    };
    const scheduleHide = () => {
      if (!frame) frame = requestAnimationFrame(hideUnderBar);
    };

    input.addEventListener("input", update);
    input.addEventListener("input", showResults);
    // Sent by the page when a filter in the bar's slot changes, e.g. a spell level.
    this.addEventListener("filter-change", showResults);
    clear.addEventListener("click", reset);
    // Escape clears in every browser, not only those with a native search field.
    input.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && input.value) {
        event.preventDefault();
        reset();
      }
    });

    page?.addEventListener("scroll", scheduleHide, { passive: true });
    // The list changes height when it is filtered or a spell opens, moving what follows.
    if (list) new ResizeObserver(scheduleHide).observe(list);
    scheduleHide();
  }
}

customElements.define("search-bar", SearchBar);
