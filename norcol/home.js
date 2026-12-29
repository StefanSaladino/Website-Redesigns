"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const header = $("header");
const toggle = $(".toggle");

function menu(open) {
  header.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  $("use", toggle).setAttribute("href", open ? "#icon-close" : "#icon-menu");
}

function updateHeader() {
  header.classList.toggle("solid", window.scrollY > 48);
}

toggle.addEventListener("click", () => {
  const open = !header.classList.contains("open");
  menu(open);
  if (open) $("nav a").focus({ preventScroll: true });
});
document.addEventListener("click", (event) => {
  if (!toggle.contains(event.target)) menu(false);
});
header.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) menu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("open")) {
    menu(false);
    toggle.focus();
  }
});
matchMedia("(max-width: 880px)").addEventListener("change", () => menu(false));
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const products = {
  windows: [
    "Windows",
    "Explore vinyl, storm and four-track windows for new construction or replacement. Bring your plans to the showroom for a supply-only quote or ask about installation.",
  ],
  entrance: [
    "Doors",
    "Compare entrance, garden, storm and sliding patio doors. Visit the showroom to explore glass, hardware styles and colours for your home.",
  ],
  railing: [
    "Railings",
    "Choose from Vista aluminum railing systems with picket, glass and cable options. Bring a drawing of your deck, porch or stairs for a materials quote.",
  ],
  siding: [
    "Siding & wall applications",
    "Compare horizontal, vertical and board-and-batten profiles. Add texture with shakes or vinyl stone, or explore skirting and colours at the showroom.",
  ],
  fascia: [
    "Soffit & fascia",
    "Explore plain and vented soffit in aluminum or vinyl. Match it with aluminum fascia to protect the wood along the edge of your roof.",
  ],
  eaves: [
    "Eavestrough",
    "Ask about seamless eavestrough, custom mitres and leaf protection. Supply-only orders can be picked up or formed on site.",
  ],
  profile: [
    "Custom fabrication",
    "Bring a sketch with the dimensions of your aluminum profile. Norcol bends custom flashing, caps and trim in a range of colours, with matching fasteners available.",
  ],
};

// Let visitors control the pace of the photographs, including with a horizontal swipe.
const slides = $$(".slides img");
const featured = $(".featured");
const sequence = ["windows", "entrance", "railing", "siding"];
let active = 0;
function move(direction) {
  slides[active].classList.remove("current");
  active = (active + direction + slides.length) % slides.length;
  slides[active].classList.add("current");
  $(".counter").textContent = String(active + 1).padStart(2, "0");
  $(".track").style.setProperty("--at", active * 100 + "%");
  featured.dataset.product = sequence[active];
  featured.textContent = active === 3 ? "Siding" : products[sequence[active]][0];
}
$(".prev").onclick = () => move(-1);
$(".next").onclick = () => move(1);
let start;
$(".hero").addEventListener(
  "touchstart",
  (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  },
  { passive: true },
);
$(".hero").addEventListener("touchend", (event) => {
  if (!start || event.touches.length) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.6) {
    move(dx < 0 ? 1 : -1);
  }
  start = null;
});

// One in-memory selection drives the image markers, list and quote preview.
const selected = new Set();
const detail = $("#detail");
const quote = $("#quote");
const form = $("form", quote);
const summary = $(".summary", quote);
const options = $$("[data-pick]");
function syncSelection() {
  for (const button of options) {
    button.setAttribute("aria-pressed", String(selected.has(button.dataset.pick)));
  }
  $(".count").textContent = selected.size
    ? selected.size + (selected.size === 1 ? " product selected" : " products selected")
    : "";
  $(".error").hidden = true;
}
options.forEach((button) => {
  button.onclick = () => {
    const id = button.dataset.pick;
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    syncSelection();
  };
});
function openDialog(dialog) {
  menu(false);
  dialog.showModal();
  dialog.scrollTop = 0;
}
$$("[data-product]").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.product;
    const [title, description] = products[id];
    $("#product-title").textContent = title;
    $("p", detail).textContent = description;
    $("img", detail).src = "assets/images/" + id + ".webp";
    $("img", detail).classList.toggle("diagram", id === "profile");
    $(".add").firstChild.textContent = selected.has(id) ? "Review project " : "Add to project ";
    detail.dataset.product = id;
    openDialog(detail);
  });
});
function editProject() {
  form.hidden = false;
  summary.hidden = true;
  syncSelection();
  if (!quote.open) openDialog(quote);
  else {
    $(".close", quote).focus();
    quote.scrollTop = 0;
  }
}
$(".add").onclick = () => {
  selected.add(detail.dataset.product);
  detail.close();
  editProject();
};
$$(".quote").forEach((button) => (button.onclick = editProject));
$$("dialog").forEach((dialog) => {
  $(".close", dialog).onclick = () => dialog.close();
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!selected.size) {
    $(".error").hidden = false;
    $("[data-pick]", form).focus();
    return;
  }
  const lines = $$("p", summary);
  lines[0].textContent = [...selected].map((id) => products[id][0]).join(", ");
  lines[1].textContent = form.elements.service.value;
  lines[2].textContent = $("#notes").value.trim() || "No notes added.";
  form.hidden = true;
  summary.hidden = false;
  $(".done").focus();
  quote.scrollTop = 0;
});
$(".edit").onclick = editProject;
$(".done").onclick = () => quote.close();
