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

const main = $("main");
const flyout = $("#flyout");
const expand = $(".show-products");
function showProducts(open) {
  flyout.hidden = !open;
  expand.setAttribute("aria-expanded", String(open));
  updateHeader();
}
// The original N03 header stays over the photograph for the first 48px.
// Inside a preview the scrolling element may be a parent of the page.
function updateHeader() {
  const scrolled =
    window.scrollY > 48 || document.body.scrollTop > 48 || main.getBoundingClientRect().top < -48;
  header.classList.toggle("solid", document.body.dataset.page !== "index" || scrolled || !flyout.hidden);
}
window.addEventListener("scroll", updateHeader, { passive: true, capture: true });
window.addEventListener("resize", updateHeader);
window.addEventListener("pageshow", () => {
  updateHeader();
  restore();
  syncSelection();
});
expand.onclick = () => showProducts(flyout.hidden);
toggle.onclick = () => {
  const open = !header.classList.contains("open");
  showProducts(false);
  menu(open);
  if (open) $("nav a").focus({ preventScroll: true });
};
function closeMenu() {
  menu(false);
  showProducts(false);
}
document.addEventListener("click", (e) => {
  if (!e.target.closest(".browse") || e.target.closest("a")) showProducts(false);
  if (!toggle.contains(e.target) && !expand.contains(e.target)) menu(false);
});
header.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) closeMenu();
  else if (e.relatedTarget && !e.relatedTarget.closest(".browse")) showProducts(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!flyout.hidden) {
    showProducts(false);
    expand.focus();
  } else if (header.classList.contains("open")) {
    menu(false);
    toggle.focus();
  }
});
matchMedia("(max-width: 880px)").addEventListener("change", closeMenu);
updateHeader();
header.classList.add("ready");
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

// Only product identifiers and illustrative finishes travel between pages.
// Never store free text, contact details or feedback.
const options = $$("[data-pick]");
const productFor = (id) => options.find((button) => button.dataset.pick === id);
const selected = new Set();
const storeKey = "norcol:project:v1";
let finishes = null;
let rendering = null;
const quote = $("#quote");
const form = $("form", quote);
const summary = $(".summary", quote);
const detail = $("#detail");
const finishesLabel = () =>
  finishes
    ? Object.entries(finishes)
        .map(([k, v]) => ({ wall: "Siding", gable: "Gables", door: "Front door" })[k] + " – " + v)
        .join(" · ")
    : "";
function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storeKey));
    if (!saved || !Array.isArray(saved.items)) return;
    selected.clear();
    saved.items.filter(productFor).forEach((id) => selected.add(id));
    finishes = saved.finishes || null;
    rendering =
      typeof saved.rendering === "string" && saved.rendering.startsWith("data:image/svg+xml,")
        ? saved.rendering
        : null;
  } catch {
    /* A restricted file viewer still has the in-memory project. */
  }
}
function syncSelection() {
  if (!finishes) rendering = null;
  const house = $(".result-house");
  house.hidden = !rendering;
  if (rendering) house.src = rendering;
  const sketch = $(".drawing img");
  if (sketch) {
    if (!sketch.dataset.initial) sketch.dataset.initial = sketch.src;
    sketch.src = rendering || sketch.dataset.initial;
  }
  try {
    sessionStorage.setItem(storeKey, JSON.stringify({ items: [...selected], finishes, rendering }));
  } catch {}
  const hasProject = !!selected.size;
  for (const button of options)
    button.setAttribute("aria-pressed", String(selected.has(button.dataset.pick)));
  for (const button of $$("#products [data-product]")) {
    const id = button.dataset.product;
    button.classList.toggle("picked", selected.has(id));
    button.setAttribute("aria-label", products[id][0] + (selected.has(id) ? ", added to project" : ""));
  }
  const names = [...selected].map((id) => productFor(id).textContent.trim()).join(", ");
  if ($(".project-line")) {
    $(".selections").textContent = hasProject
      ? "In your project · " + names
      : "We can supply the materials or install them for you.";
    $(".project-line button").textContent = hasProject ? "Review my project" : "Start a free quote";
  }
  $$(".add-project").forEach((btn) => {
    const isAdded = selected.has(btn.dataset.item);
    btn.setAttribute("aria-pressed", String(isAdded));
    btn.textContent = isAdded ? "Remove from project" : "Add to project";
    btn.nextElementSibling.hidden = !hasProject;
  });
  $(".finish-note").hidden = !finishes;
  $(".finish-note span").textContent = finishesLabel();
  $(".error").hidden = true;
  $("header .quote").classList.toggle("has-items", hasProject);
}
function change(id) {
  if (selected.has(id)) selected.delete(id);
  else selected.add(id);
  if (!selected.has("siding") && !selected.has("entrance")) finishes = null;
  syncSelection();
}
for (const button of options) button.onclick = () => change(button.dataset.pick);
$(".clear-colours").onclick = () => {
  finishes = null;
  syncSelection();
};
function openDialog(dialog) {
  closeMenu();
  dialog.showModal();
  dialog.scrollTop = 0;
}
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
document.addEventListener("click", (event) => {
  const el = event.target.closest("button");
  if (!el) return;
  if (el.matches(".quote,.start")) {
    if (detail.open) detail.close();
    if (el.dataset.item) selected.add(el.dataset.item);
    editProject();
  } else if (el.matches(".add-project")) {
    change(el.dataset.item);
  } else if (el.matches(".enlarge")) {
    const img = $("img", el),
      box = $("#lightbox");
    $("img", box).src = img.src;
    $("img", box).alt = img.alt;
    openDialog(box);
  }
});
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
    options[0].focus();
    return;
  }
  const lines = $$("p", summary);
  lines[0].textContent =
    [...selected].map((id) => productFor(id).textContent.trim()).join(", ") +
    (finishes ? "\nColour ideas · " + finishesLabel() : "");
  lines[1].textContent = form.elements.service.value;
  lines[2].textContent = $("#notes").value.trim() || "No notes added.";
  form.hidden = true;
  summary.hidden = false;
  $(".print").focus();
  quote.scrollTop = 0;
});
$(".edit").onclick = editProject;
$(".done").onclick = () => quote.close();
$(".print").onclick = () => window.print();
window.addEventListener("beforeprint", () => {
  if (!quote.open || summary.hidden) return;
  const print = document.createElement("section");
  print.id = "printout";
  print.innerHTML =
    '<div class="print-head"><img alt="Norcol Custom Exteriors"><div>8951 Beachwood Rd., Wasaga Beach, ON<br>705-429-2376 &nbsp; info@norcol.ca</div></div>';
  $("img", print).src = $("header .logo img").src;
  const details = summary.cloneNode(true);
  $(".actions", details).remove();
  print.append(details);
  const note = document.createElement("small");
  note.textContent = "Showroom planning copy. Colours are illustrative. No request has been submitted.";
  print.append(note);
  document.body.append(print);
});
window.addEventListener("afterprint", () => $("#printout")?.remove());

function initHome() {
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

  // Both catalogue views open the same product details and share one project.
  const switchView = $(".switch");
  const scene = $("#elevation");
  const directory = $("#directory");
  const houseHint = $(".hint").textContent;
  switchView.onclick = () => {
    scene.hidden = !scene.hidden;
    directory.hidden = !scene.hidden;
    switchView.textContent = scene.hidden ? "Browse on the house" : "Browse by name";
    $(".hint").textContent = scene.hidden
      ? "Choose a product to see your options and start a free quote."
      : houseHint;
  };
  const markers = $$(".point");
  for (const marker of markers) {
    const line = $(`[data-line="${marker.dataset.product}"]`);
    for (const event of ["mouseenter", "focus"])
      marker.addEventListener(event, () => line.classList.add("active"));
    for (const event of ["mouseleave", "blur"])
      marker.addEventListener(event, () => line.classList.remove("active"));
  }

  let source;
  $$(".hero [data-product],#products [data-product]").forEach((button) => {
    button.onclick = () => {
      const id = button.dataset.product;
      source = button;
      $("#product-title").textContent = products[id][0];
      $("p", detail).textContent = products[id][1];
      $("img", detail).src = $('[data-product="' + id + '"] img', directory).src;
      $("img", detail).classList.toggle("diagram", id === "profile");
      $(".full-product").href = productFor(id).dataset.url;
      $(".add", detail).textContent = selected.has(id) ? "Remove from project" : "Add to project";
      $(".quote", detail).hidden = !selected.size;
      openDialog(detail);
    };
  });
  $(".add", detail).onclick = () => {
    const id = source.dataset.product;
    change(id);
    detail.close();
    if (source === featured && selected.has(id)) editProject();
  };
}
function initStudio() {
  const choice = {};
  const buttons = $$("[data-tone]");
  function apply(button) {
    const group = button.dataset.tone;
    choice[group] = button.title;
    for (const other of buttons)
      if (other.dataset.tone === group) other.setAttribute("aria-pressed", String(other === button));
    $(".paint-" + group).setAttribute("fill", button.style.getPropertyValue("--paint").trim());
    $('[data-sample="' + group + '"]').textContent = button.title;
  }
  function start(saved) {
    for (const group of ["wall", "gable", "door"]) {
      const palette = buttons.filter((x) => x.dataset.tone === group);
      apply(palette.find((x) => x.title === saved?.[group]) || palette[0]);
    }
  }
  start(finishes);
  for (const button of buttons) button.onclick = () => apply(button);
  $(".reset").onclick = () => start(null);
  $(".save-paint").onclick = () => {
    finishes = { ...choice };
    // Keep the same drawing in the planner, preview and printed project.
    const vector = new XMLSerializer().serializeToString($(".model svg"));
    rendering = "data:image/svg+xml," + encodeURIComponent(vector);
    selected.add("siding");
    selected.add("entrance");
    editProject();
  };
}
function initContact() {
  const proof = $(".proof");
  let current = $("#message");
  function showForm(next) {
    proof.hidden = true;
    current = next;
    $$(".inquiry").forEach((f) => (f.hidden = f !== next));
    $$("[data-show]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.show === next.id)));
  }
  $$("[data-show]").forEach((button) => (button.onclick = () => showForm($("#" + button.dataset.show))));
  $$(".inquiry").forEach(
    (f) =>
      (f.onsubmit = (event) => {
        event.preventDefault();
        const fields = $$("input,textarea", f).filter((field) =>
          field.type === "radio" ? field.checked : field.value.trim(),
        );
        $("p", proof).textContent = fields
          .map(
            (field) =>
              (field.type === "radio" ? "Rating" : field.labels[0].textContent) +
              " · " +
              field.value.trim(),
          )
          .join("\n");
        f.hidden = true;
        proof.hidden = false;
        $("h2", proof).focus();
      }),
  );
  $(".edit-message").onclick = () => {
    showForm(current);
    $("input", current).focus();
  };
}
function initPage() {
  closeMenu();
  updateHeader();
  restore();
  if ($(".hero")) initHome();
  if ($(".paints")) initStudio();
  if ($(".forms")) initContact();
  syncSelection();
}
initPage();
