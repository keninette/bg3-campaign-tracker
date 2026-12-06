// A spell's details in a tooltip: a popover that its name's button opens.
// - A tap or click opens it, and keeps it open; the popover API closes it on a tap
//   outside or Escape, and closes the previous one when another opens.
// - With a mouse, hovering the name also shows it, until the mouse leaves both the
//   name and the tooltip (so its wiki link stays reachable).
// It sits next to the name, below it or above when there is no room, and closes when
// the page scrolls.

const GAP = 6;
const MARGIN = 8;
const HOVER_DELAY = 150;

const page = document.querySelector<HTMLElement>(".book-page");
const canHover = matchMedia("(hover: hover) and (pointer: fine)");

function place(trigger: HTMLElement, tooltip: HTMLElement) {
  const name = trigger.querySelector(".spell-name") ?? trigger;
  const anchor = name.getBoundingClientRect();
  const { width, height } = tooltip.getBoundingClientRect();

  // On the name's right when there is room, so it doesn't hide the next names.
  if (anchor.right + 2 * GAP + width <= innerWidth - MARGIN) {
    const top = Math.min(Math.max(MARGIN, anchor.top - GAP), innerHeight - MARGIN - height);
    tooltip.style.top = `${Math.max(MARGIN, top)}px`;
    tooltip.style.left = `${anchor.right + 2 * GAP}px`;
    return;
  }

  // Otherwise below it, or above when there is no room below.
  const below = anchor.bottom + GAP;
  const above = anchor.top - GAP - height;
  let top = below;
  if (below + height > innerHeight - MARGIN) {
    top = above >= MARGIN ? above : Math.max(MARGIN, innerHeight - MARGIN - height);
  }
  const left = Math.min(Math.max(MARGIN, anchor.left), innerWidth - MARGIN - width);
  tooltip.style.top = `${top}px`;
  tooltip.style.left = `${left}px`;
}

let open: HTMLElement | undefined;

document.querySelectorAll<HTMLButtonElement>(".spell-trigger").forEach((trigger) => {
  const tooltip = document.getElementById(trigger.getAttribute("popovertarget") ?? "");
  if (!tooltip) return;

  // Opened by hovering, not by a click: a click then keeps it open rather than closing it.
  let byHover = false;
  let timer = 0;
  const later = (action: () => void) => {
    clearTimeout(timer);
    timer = window.setTimeout(action, HOVER_DELAY);
  };
  const isOpen = () => tooltip.matches(":popover-open");

  tooltip.addEventListener("toggle", (event) => {
    if ((event as ToggleEvent).newState === "open") {
      open = tooltip;
      place(trigger, tooltip);
    } else {
      if (open === tooltip) open = undefined;
      byHover = false;
    }
  });

  trigger.addEventListener("click", (event) => {
    if (isOpen() && byHover) {
      // Cancels the button's toggle.
      event.preventDefault();
      byHover = false;
    }
  });

  const hoverIn = () => {
    if (!canHover.matches) return;
    later(() => {
      if (!isOpen()) {
        tooltip.showPopover();
        byHover = true;
      }
    });
  };
  const hoverOut = () => {
    if (!canHover.matches) return;
    later(() => {
      if (isOpen() && byHover) tooltip.hidePopover();
    });
  };
  trigger.addEventListener("mouseenter", hoverIn);
  trigger.addEventListener("mouseleave", hoverOut);
  tooltip.addEventListener("mouseenter", () => clearTimeout(timer));
  tooltip.addEventListener("mouseleave", hoverOut);
});

// It would stay put while its name scrolls away.
page?.addEventListener("scroll", () => open?.hidePopover(), { passive: true });
addEventListener("resize", () => open?.hidePopover());
