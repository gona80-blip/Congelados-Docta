// Congelados Docta - Pedidos por WhatsApp (sin backend)
const WHATSAPP_NUMBER = "5493517644189"; // sin + ni espacios

// Opciones de sabores (podés editarlas cuando quieras)
const FLAVORS = {
  empanadas_promo: ["Pollo", "Espinaca", "Jamón y Queso", "Carne Suave", "Árabes"],
  tartas_promo: ["Pollo", "Espinaca", "Jamón y Queso", "Calabacín"],
  canastitas_promo: ["Caprese", "Humita", "Calabresa"],
};

const PRODUCTS = [
  { id: "tartas_promo", category: "Promos", name: "Tartas (Promo)", price: 19000, unit: "4 unidades", desc: "Promo ideal para resolver la semana.", tag: "Promo", flavors: true },
  { id: "empanadas_promo", category: "Promos", name: "Empanadas (Promo)", price: 24000, unit: "24 unidades surtidas", desc: "Surtidas, listas para horno o freír.", tag: "Promo", flavors: true },
  { id: "canastitas_promo", category: "Promos", name: "Canastitas (Promo)", price: 25000, unit: "24 unidades surtidas", desc: "Surtidas: caprese, humita, calabresa.", tag: "Promo", flavors: true },

  { id: "sorrentinos_fileto", category: "Pastas listas", name: "Sorrentinos + Fileto", price: 12500, unit: "con salsa", desc: "Pastas listas + salsa fileto.", tag: "Pasta" },
  { id: "sorrentinos_bolo", category: "Pastas listas", name: "Sorrentinos + Bolognesa", price: 13500, unit: "con salsa", desc: "Pastas listas + salsa bolognesa.", tag: "Pasta" },
  { id: "panzottis_fileto", category: "Pastas listas", name: "Panzottis + Fileto", price: 12500, unit: "con salsa", desc: "Pastas listas + salsa fileto.", tag: "Pasta" },
  { id: "panzottis_bolo", category: "Pastas listas", name: "Panzottis + Bolognesa", price: 13500, unit: "con salsa", desc: "Pastas listas + salsa bolognesa.", tag: "Pasta" },
  { id: "lasagna", category: "Pastas listas", name: "Lasaña", price: 8800, unit: "unidad", desc: "Opción contundente.", tag: "Pasta" },

  { id: "panaderia", category: "Bonus", name: "Panadería congelada", price: null, unit: "consulta", desc: "Criollos y medialunas para hornear. (Consultar stock)", tag: "Consulta" },
  { id: "postre", category: "Bonus", name: "Postre artesanal (agregado)", price: 16000, unit: "agregado", desc: "Sumalo a cualquier promo.", tag: "Postre" },
];

const IMG = "assets/flyer.png";
const currencyARS = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });

const state = {
  filter: "all",
  cart: loadCart(),
  flavors: loadFlavors(),
};

function loadCart(){
  try{
    const raw = localStorage.getItem("cd_cart");
    if(!raw) return {};
    const parsed = JSON.parse(raw);
    if(typeof parsed !== "object" || parsed === null) return {};
    return parsed;
  }catch{ return {}; }
}
function saveCart(){ localStorage.setItem("cd_cart", JSON.stringify(state.cart)); }

function loadFlavors(){
  try{
    const raw = localStorage.getItem("cd_flavors");
    if(!raw) return {};
    const parsed = JSON.parse(raw);
    if(typeof parsed !== "object" || parsed === null) return {};
    return parsed;
  }catch{ return {}; }
}
function saveFlavors(){ localStorage.setItem("cd_flavors", JSON.stringify(state.flavors)); }

function setQty(id, qty){
  const q = Math.max(0, Math.min(99, Number(qty) || 0));
  if(q === 0) delete state.cart[id];
  else state.cart[id] = q;
  saveCart();
  renderCart();
  const input = document.querySelector(`[data-qty-input="${id}"]`);
  if(input) input.value = q;
}
function addOne(id){ setQty(id, (state.cart[id] || 0) + 1); }
function subOne(id){ setQty(id, (state.cart[id] || 0) - 1); }

function flavorSummary(id){
  const arr = state.flavors[id] || [];
  if(!arr.length) return "Sin elegir";
  return arr.join(", ");
}

function productCard(p){
  const qty = state.cart[p.id] || 0;
  const priceText = (p.price === null) ? "A consultar" : currencyARS.format(p.price);
  const unitText = p.unit ? `· ${p.unit}` : "";
  const badge = p.tag ? `<span class="badge">❄️ ${escapeHtml(p.tag)}</span>` : "";
  const note = (p.price === null) ? `<div class="note">Este ítem se envía como consulta (sin precio fijo).</div>` : "";

  const flavorsBox = p.flavors ? `
    <div class="flavors">
      <div>
        <div style="font-weight:900">Sabores</div>
        <div class="muted" id="flv_${p.id}">${escapeHtml(flavorSummary(p.id))}</div>
      </div>
      <button class="btn btn--ghost" type="button" data-flavors="${p.id}">Elegir</button>
    </div>
  ` : "";

  return `
  <article class="card" data-category="${escapeHtml(p.category)}">
    <img class="card__img" src="${IMG}" alt="Productos Congelados Docta" loading="lazy" />
    <div class="card__body">
      <div class="badges">
        <span class="badge">${escapeHtml(p.category)}</span>
        ${badge}
      </div>
      <h3 class="title">${escapeHtml(p.name)}</h3>
      <p class="desc">${escapeHtml(p.desc || "")}</p>
      <div class="price">
        <strong>${priceText}</strong>
        <span>${escapeHtml(unitText)}</span>
      </div>
      ${flavorsBox}
      <div class="card__controls">
        <div class="qty" aria-label="Cantidad">
          <button type="button" aria-label="Restar" data-sub="${p.id}">−</button>
          <input data-qty-input="${p.id}" inputmode="numeric" pattern="[0-9]*" value="${qty}" aria-label="Cantidad" />
          <button type="button" aria-label="Sumar" data-add="${p.id}">+</button>
        </div>
        <button class="btn btn--ghost" type="button" data-add="${p.id}">Agregar</button>
      </div>
      ${note}
    </div>
  </article>`;
}

function renderProducts(){
  const grid = document.getElementById("productGrid");
  const filtered = PRODUCTS.filter(p => state.filter === "all" ? true : p.category === state.filter);
  grid.innerHTML = filtered.map(productCard).join("");

  grid.querySelectorAll("[data-add]").forEach(btn => btn.addEventListener("click", () => addOne(btn.dataset.add)));
  grid.querySelectorAll("[data-sub]").forEach(btn => btn.addEventListener("click", () => subOne(btn.dataset.sub)));

  grid.querySelectorAll("[data-qty-input]").forEach(inp => {
    inp.addEventListener("change", () => setQty(inp.dataset.qtyInput, inp.value));
    inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D+/g, ""); });
  });

  grid.querySelectorAll("[data-flavors]").forEach(btn => btn.addEventListener("click", () => openFlavorDialog(btn.dataset.flavors)));
}

function cartItems(){
  return Object.entries(state.cart)
    .map(([id, qty]) => {
      const p = PRODUCTS.find(x => x.id === id);
      if(!p) return null;
      return { ...p, qty: Number(qty) || 0 };
    })
    .filter(Boolean)
    .filter(x => x.qty > 0);
}

function calcSubtotal(items){
  return items.reduce((sum, it) => sum + ((it.price ?? 0) * it.qty), 0);
}

function renderCart(){
  const items = cartItems();
  const empty = document.getElementById("cartEmpty");
  const list = document.getElementById("cartList");
  const subtotalEl = document.getElementById("subtotal");

  if(items.length === 0){
    empty.style.display = "block";
    list.innerHTML = "";
    subtotalEl.textContent = currencyARS.format(0);
    return;
  }
  empty.style.display = "none";

  list.innerHTML = items.map(it => {
    const lineTotal = (it.price === null) ? "A consultar" : currencyARS.format(it.price * it.qty);
    const priceEach = (it.price === null) ? "" : `${currencyARS.format(it.price)} c/u`;
    const flv = it.flavors ? (state.flavors[it.id]?.length ? state.flavors[it.id].join(", ") : "Sin elegir") : null;
    const flvLine = flv ? `<small>Sabores: ${escapeHtml(flv)}</small>` : "";

    return `
      <li class="cart__item">
        <div>
          <strong>${escapeHtml(it.name)} × ${it.qty}</strong>
          <small>${escapeHtml(it.category)} ${priceEach ? "· " + priceEach : ""}</small>
          ${flvLine}
        </div>
        <div style="text-align:right; display:flex; gap:10px; align-items:center;">
          <div><strong>${lineTotal}</strong></div>
          <button type="button" title="Quitar" data-remove="${it.id}">Quitar</button>
        </div>
      </li>
    `;
  }).join("");

  list.querySelectorAll("[data-remove]").forEach(btn => btn.addEventListener("click", () => setQty(btn.dataset.remove, 0)));
  subtotalEl.textContent = currencyARS.format(calcSubtotal(items));
}

/* ====== Modal de sabores ====== */
let currentFlavorProductId = null;

function openFlavorDialog(productId){
  currentFlavorProductId = productId;
  const p = PRODUCTS.find(x => x.id === productId);
  if(!p) return;

  const dlg = document.getElementById("flavorDialog");
  const title = document.getElementById("dlgTitle");
  const hint = document.getElementById("dlgHint");
  const options = document.getElementById("dlgOptions");

  title.textContent = `Sabores: ${p.name}`;
  hint.textContent = "Podés seleccionar varios (surten la promo).";

  const list = FLAVORS[productId] || [];
  const selected = new Set(state.flavors[productId] || []);

  options.innerHTML = list.map((name, idx) => {
    const id = `opt_${productId}_${idx}`;
    const checked = selected.has(name) ? "checked" : "";
    return `
      <label class="opt" for="${id}">
        <input id="${id}" type="checkbox" name="flv" value="${escapeHtml(name)}" ${checked}>
        <div>
          <div style="font-weight:900">${escapeHtml(name)}</div>
          <div class="muted small">Seleccionar</div>
        </div>
      </label>
    `;
  }).join("");

  dlg.showModal();
}

function saveFlavorDialog(){
  const dlg = document.getElementById("flavorDialog");
  if(!currentFlavorProductId) return;

  const selected = Array.from(document.querySelectorAll('#dlgOptions input[name="flv"]:checked'))
    .map(i => i.value);

  state.flavors[currentFlavorProductId] = selected;
  saveFlavors();

  const line = document.getElementById(`flv_${currentFlavorProductId}`);
  if(line) line.textContent = flavorSummary(currentFlavorProductId);

  renderCart();
  dlg.close();
}

function setupFlavorDialog(){
  const form = document.getElementById("flavorForm");
  const cancelBtn = document.getElementById("dlgCancel");
  cancelBtn.addEventListener("click", () => document.getElementById("flavorDialog").close());

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    saveFlavorDialog();
  });
}

/* ====== WhatsApp ====== */
function getDeliveryMode(){
  const el = document.querySelector('input[name="delivery"]:checked');
  return el ? el.value : "Envío a domicilio";
}

function buildWhatsappMessage(){
  const items = cartItems();
  const name = document.getElementById("name").value.trim();
  const address = document.getElementById("address").value.trim();
  const notes = document.getElementById("notes").value.trim();
  const delivery = getDeliveryMode();

  const lines = [];
  lines.push("Hola! Quiero hacer un pedido en *Congelados Docta* ❄️");
  lines.push("");

  if(name) lines.push(`👤 Nombre: ${name}`);
  lines.push(`🚚 Modalidad: ${delivery}`);
  if(address) lines.push(`📍 Dirección/Barrio: ${address}`);
  lines.push("");

  lines.push("🧾 Pedido:");
  items.forEach(it => {
    const pricePart = (it.price === null) ? " (a consultar)" : ` (${currencyARS.format(it.price)} c/u)`;
    const flv = it.flavors ? (state.flavors[it.id]?.length ? ` | Sabores: ${state.flavors[it.id].join(", ")}` : " | Sabores: sin elegir") : "";
    lines.push(`- ${it.name} x${it.qty}${pricePart}${flv}`);
  });

  const subtotal = calcSubtotal(items);
  lines.push("");
  lines.push(`Subtotal estimado: *${currencyARS.format(subtotal)}*`);
  lines.push("Envío: a coordinar");
  if(notes){
    lines.push("");
    lines.push(`📝 Aclaraciones: ${notes}`);
  }
  lines.push("");
  lines.push("Gracias! 🙌");

  return lines.join("\n");
}

function openWhatsApp(){
  const items = cartItems();
  if(items.length === 0){
    alert("Agregá al menos un producto al pedido 🙂");
    return;
  }
  const msg = buildWhatsappMessage();
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank", "noopener");
}

function setupFilters(){
  document.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach(c => c.classList.remove("chip--active"));
      chip.classList.add("chip--active");
      state.filter = chip.dataset.filter === "all" ? "all" : chip.dataset.filter;
      renderProducts();
    });
  });
}

function setupWAQuickLinks(){
  const quickMsg = "Hola! Quiero hacer un pedido en Congelados Docta ❄️";
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(quickMsg)}`;
  document.getElementById("waLinkTop").href = url;
  document.getElementById("waLinkBottom").href = url;
}

function escapeHtml(str){
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function init(){
  document.getElementById("year").textContent = new Date().getFullYear();
  setupFilters();
  setupWAQuickLinks();
  setupFlavorDialog();

  renderProducts();
  renderCart();

  document.getElementById("sendBtn").addEventListener("click", openWhatsApp);
  document.getElementById("clearBtn").addEventListener("click", () => {
    if(confirm("¿Vaciar el carrito?")){
      state.cart = {};
      state.flavors = {};
      saveCart();
      saveFlavors();
      renderProducts();
      renderCart();
    }
  });
}

document.addEventListener("DOMContentLoaded", init);
