/**
 * Fullscreen menu overlay.
 * Inserts the menu HTML once per page, then wires up the existing `.nav-menu`
 * button(s) on the page to open it. Works on any page that loads this script.
 *
 * To edit the menu items / socials: change the strings in `menuHTML` below.
 */

const menuHTML = `
  <div class="menu-overlay" id="menu-overlay" hidden role="dialog" aria-modal="true" aria-label="Main menu">
    <button class="menu-overlay__close" type="button" aria-label="Close menu">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
      </svg>
    </button>

    <nav class="menu-overlay__nav" aria-label="Main">
      <ul class="menu-overlay__list">
        <li><a href="./index.html" class="menu-overlay__link" data-key="home">Home</a></li>
        <li><a href="./journal.html" class="menu-overlay__link" data-key="journal">Journal</a></li>
        <li><a href="./index.html#portfolio" class="menu-overlay__link" data-key="portfolio">Portfolio</a></li>
        <li><a href="./index.html#process" class="menu-overlay__link" data-key="process">Process</a></li>
      </ul>
    </nav>

    <div class="menu-overlay__footer">
      <p class="menu-overlay__tagline">Stay in touch</p>
      <div class="menu-overlay__socials">
        <a href="mailto:hello@aiden.com" class="menu-overlay__social" aria-label="Email">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
            <polyline points="22,6 12,13 2,6"></polyline>
          </svg>
        </a>
        <a href="#" class="menu-overlay__social" aria-label="Instagram">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
          </svg>
        </a>
        <a href="#" class="menu-overlay__social" aria-label="X (Twitter)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
          </svg>
        </a>
      </div>
    </div>
  </div>
`;

document.body.insertAdjacentHTML("beforeend", menuHTML);

const overlay = document.getElementById("menu-overlay");
const closeBtn = overlay.querySelector(".menu-overlay__close");
const menuButtons = document.querySelectorAll(".nav-menu");
const links = overlay.querySelectorAll(".menu-overlay__link");

// Mark the current page's link as active
const path = location.pathname.split("/").pop() || "index.html";
const currentKey =
  path.startsWith("journal") ? "journal" :
  path.startsWith("index") || path === "" ? "home" : null;
if (currentKey) {
  const active = overlay.querySelector(`.menu-overlay__link[data-key="${currentKey}"]`);
  if (active) {
    active.classList.add("is-active");
    active.setAttribute("aria-current", "page");
  }
}

let closeTimer = null;

function openMenu() {
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
  overlay.hidden = false;
  document.body.classList.add("menu-open");
  requestAnimationFrame(() => overlay.classList.add("is-open"));
}

function closeMenu() {
  overlay.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  closeTimer = setTimeout(() => {
    overlay.hidden = true;
    closeTimer = null;
  }, 300);
}

menuButtons.forEach((btn) => btn.addEventListener("click", openMenu));
closeBtn.addEventListener("click", closeMenu);

// Click on the dark backdrop closes (but not on the menu content)
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeMenu();
});

// Close on any link click — navigation happens via the href naturally
links.forEach((link) => link.addEventListener("click", closeMenu));

// Escape closes
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !overlay.hidden) closeMenu();
});
