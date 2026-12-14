// Marks the menu link for the section on screen with aria-current, so screen
// readers say "current" and the CSS can underline it (never colour alone).
// The current section is the last one whose top has scrolled above a line
// 30% down the screen. At the very bottom of the page it's the last one,
// because a short last section may never reach that line.

const LINE = 0.3;

const links = [
  ...document.querySelectorAll<HTMLAnchorElement>('.site-nav a[href^="#"]'),
];

// Each link with the section it points to. A link whose section is missing
// is left out, so it is simply never marked
const targets = links.flatMap((link) => {
  const section = document.getElementById(link.hash.slice(1));
  return section ? [{ link, section }] : [];
});

const currentLink = (): HTMLAnchorElement | undefined => {
  const atBottom =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 2;
  if (atBottom) {
    return targets.at(-1)?.link;
  }
  const line = window.innerHeight * LINE;
  const passed = targets.filter(
    ({ section }) => section.getBoundingClientRect().top <= line
  );
  return passed.at(-1)?.link;
};

const update = (): void => {
  const current = currentLink();
  for (const { link } of targets) {
    if (link === current) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  }
};

// Scroll fires many times a second, so the work waits for the next frame
let waiting = false;
const updateSoon = (): void => {
  if (!waiting) {
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      update();
    });
  }
};

window.addEventListener("scroll", updateSoon, { passive: true });
window.addEventListener("resize", updateSoon);
update();
