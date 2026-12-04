const nav = document.querySelector(".site-nav");
const navToggle = document.querySelector(".nav-toggle");
const mobileHeader = window.matchMedia("(max-width: 45rem)");

function setNavigation(open) {
  nav.hidden = mobileHeader.matches && !open;
  navToggle.hidden = !mobileHeader.matches;
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Закрыть навигацию" : "Открыть навигацию");
}

nav.classList.add("is-enhanced");
setNavigation(false);
document.documentElement.classList.remove("nav-loading");
mobileHeader.addEventListener("change", () => setNavigation(false));
navToggle.addEventListener("click", () => {
  setNavigation(navToggle.getAttribute("aria-expanded") === "false");
});
nav.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !mobileHeader.matches) return;

  setNavigation(false);
  const heading = document.querySelector(link.hash)?.querySelector("h2");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || navToggle.getAttribute("aria-expanded") !== "true") return;

  setNavigation(false);
  navToggle.focus();
});

const gallery = document.querySelector(".gallery");
const stage = gallery.querySelector("[data-gallery-stage]");
const slides = Array.from(gallery.querySelectorAll(".gallery-slide"));
const counter = gallery.querySelector(".gallery-counter");
const controls = gallery.querySelector(".gallery-controls");
let currentSlide = 0;
let dragStart = null;

function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;

  for (const [slideIndex, slide] of slides.entries()) {
    const offset = (slideIndex - currentSlide + slides.length) % slides.length;
    slide.dataset.position = String(offset === slides.length - 1 ? -1 : offset);
    slide.setAttribute("aria-hidden", String(offset !== 0));
  }
  counter.textContent = `Фото ${currentSlide + 1} из ${slides.length}`;
}

gallery.classList.add("is-enhanced");
controls.hidden = false;
stage.tabIndex = 0;
stage.setAttribute("role", "group");
stage.setAttribute("aria-label", "Листайте фотографии клавишами влево и вправо");
showSlide(0);

gallery.querySelector(".gallery-prev").addEventListener("click", () => showSlide(currentSlide - 1));
gallery.querySelector(".gallery-next").addEventListener("click", () => showSlide(currentSlide + 1));
gallery.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

  event.preventDefault();
  showSlide(currentSlide + (event.key === "ArrowLeft" ? -1 : 1));
});
stage.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;

  dragStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener("pointerup", (event) => {
  if (dragStart?.id !== event.pointerId) return;

  const distanceX = event.clientX - dragStart.x;
  const distanceY = event.clientY - dragStart.y;
  dragStart = null;
  if (Math.abs(distanceX) >= 40 && Math.abs(distanceX) > Math.abs(distanceY)) {
    showSlide(currentSlide + (distanceX < 0 ? 1 : -1));
  }
});
stage.addEventListener("lostpointercapture", () => { dragStart = null; });

document.querySelectorAll(".specular").forEach((link) => {
  link.addEventListener("pointermove", (event) => {
    const bounds = link.getBoundingClientRect();
    link.style.setProperty("--shine-x", `${event.clientX - bounds.left}px`);
    link.style.setProperty("--shine-y", `${event.clientY - bounds.top}px`);
  });
});
