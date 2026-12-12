// Site menu: links in the header on wider screens; on phones a pop-up that
// closes after a link is chosen, on Escape, or when focus leaves
// Shared tablet/desktop breakpoint: keep 48rem in sync with
// @media (min-width: 48rem) in css/styles.css
const DESKTOP_BREAKPOINT = "(min-width: 48rem)";
const menu = document.querySelector<HTMLDetailsElement>(".site-nav details");

if (menu) {
  const toggle = menu.querySelector("summary");

  // On tablets and up the links sit in the header, so keep the menu open there
  const wideScreen = window.matchMedia(DESKTOP_BREAKPOINT);
  const syncMenuToScreen = () => {
    menu.open = wideScreen.matches;
  };
  syncMenuToScreen();
  wideScreen.addEventListener("change", syncMenuToScreen);

  // Remove the media-query listener when the page is permanently unloaded
  // (keeping it alive if the browser caches the page in bfcache)
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) {
      wideScreen.removeEventListener("change", syncMenuToScreen);
    }
  });

  // Close after a link is chosen, so the menu doesn't cover the section.
  // The click can land on text, which isn't an Element, so that's checked first
  menu.addEventListener("click", (event) => {
    const target = event.target;
    if (
      target instanceof Element &&
      target.closest("a") &&
      !wideScreen.matches
    ) {
      menu.open = false;
    }
  });

  // Escape closes the menu and puts focus back on "Menu"
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open && !wideScreen.matches) {
      menu.open = false;
      toggle?.focus();
    }
  });

  // Close when keyboard focus moves outside the menu. relatedTarget is null
  // when focus leaves the page, which also counts as outside
  menu.addEventListener("focusout", (event) => {
    const next = event.relatedTarget;
    const stillInside = next instanceof Node && menu.contains(next);
    if (!stillInside && !wideScreen.matches) {
      menu.open = false;
    }
  });
}
