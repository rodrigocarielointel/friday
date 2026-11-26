import { PROJECT_CONFIG, SECTIONS, PRODUCTS } from "./data/catalog.js";

const STORAGE_CART = "bf26_sim_cart_v1";
const STORAGE_BUDGET = "bf26_sim_budget_v1";
const STORAGE_THEME = "bf26_theme_v1";

const MAX_SLIDER = PROJECT_CONFIG.maxItemCap || 1000;

const state = {
  macro: "all",
  sub: "all",
  store: "all",
  sort: "price_asc",
  search: "",
  maxPrice: MAX_SLIDER,
  chips: new Set(),
  look: { calca: "v3", camisa: "v1", cinto: "v2" },
  cart: new Set(JSON.parse(localStorage.getItem(STORAGE_CART) || "[]")),
  budget: Number(localStorage.getItem(STORAGE_BUDGET)) || PROJECT_CONFIG.defaultBudget,
};

const fmt = (n) => "R$ " + Number(n).toFixed(2).replace(".", ",");
const dropPct = (p) => Math.round(((p.hist - p.final) / p.hist) * 100);

function saveState() {
  localStorage.setItem(STORAGE_CART, JSON.stringify([...state.cart]));
  localStorage.setItem(STORAGE_BUDGET, String(state.budget));
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

function copyCoupon(code, label) {
  if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
  showToast(`🎟️ Cupom "${code}" copiado${label ? " — " + label : ""}`);
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_THEME) || "dark";
  document.documentElement.setAttribute("data-theme", saved);
  document.getElementById("theme-icon").textContent = saved === "dark" ? "☀️" : "🌙";
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", cur);
  localStorage.setItem(STORAGE_THEME, cur);
  document.getElementById("theme-icon").textContent = cur === "dark" ? "☀️" : "🌙";
}

function populateStores() {
  const sel = document.getElementById("store-select");
  const stores = [...new Set(PRODUCTS.map((p) => p.store))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  sel.innerHTML = `<option value="all">Todas as lojas (${stores.length})</option>` +
    stores.map((s) => `<option value="${s}">${s}</option>`).join("");
}

function startCountdown() {
  const target = new Date(PROJECT_CONFIG.blackFridayIso).getTime();
  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      document.getElementById("countdown-label").textContent = "🔥 BLACK FRIDAY 2026 AO VIVO — MONITORAMENTO ATIVO";
      ["cd-days", "cd-hours", "cd-mins", "cd-secs"].forEach((id) => (document.getElementById(id).textContent = "00"));
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    document.getElementById("cd-days").textContent = String(d).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(h).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(m).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(s).padStart(2, "0");
  };
  tick();
  setInterval(tick, 1000);
}

function renderKPIs() {
  const roupas = PRODUCTS.filter((p) => p.macro === "roupas");
  const tech = PRODUCTS.filter((p) => p.macro === "tech");
  const qol = PRODUCTS.filter((p) => p.macro === "qol");
  const absurdas = PRODUCTS.filter((p) => p.macro === "absurdas");
  const pisos = PRODUCTS.filter((p) => p.isHighlight).length;
  const maxDrop = Math.max(...PRODUCTS.map(dropPct));
  const bestCombo =
    Math.min(...PRODUCTS.filter((p) => p.section === "calca").map((p) => p.final)) +
    Math.min(...PRODUCTS.filter((p) => p.section === "camisa").map((p) => p.final)) +
    Math.min(...PRODUCTS.filter((p) => p.section === "cinto").map((p) => p.final));

  document.getElementById("cnt-all").textContent = PRODUCTS.length;
  document.getElementById("cnt-roupas").textContent = roupas.length;
  document.getElementById("cnt-tech").textContent = tech.length;
  const qolEl = document.getElementById("cnt-qol");
  if (qolEl) qolEl.textContent = qol.length;
  const absEl = document.getElementById("cnt-absurdas");
  if (absEl) absEl.textContent = absurdas.length;

  const cards = [
    { label: "Ofertas Auditadas", val: `${PRODUCTS.length} itens`, sub: `${roupas.length} Roupas • ${tech.length} Tech • ${qol.length} QoL • ${absurdas.length} Absurdas` },
    { label: "Piso Histórico / Destaques", val: `${pisos} 🔥`, sub: "100% abaixo de R$ 965" },
    { label: "Maior Queda Real", val: `-${maxDrop}%`, sub: "Com cupom validado + Pix" },
    { label: "Melhor Combo Esporte Fino", val: fmt(bestCombo), sub: "Calça + Camisa + Cinto (Tam. G)" },
    { label: "Links Diretos & Fotos", val: "100%", sub: `${PRODUCTS.length}/${PRODUCTS.length} páginas oficiais` },
  ];
  document.getElementById("kpi-bar").innerHTML = cards
    .map(
      (c) => `
      <div class="kpi-card">
        <div class="kpi-label">${c.label}</div>
        <div class="kpi-val">${c.val}</div>
        <div class="kpi-sub">${c.sub}</div>
      </div>`
    )
    .join("");
}

function renderSubPills() {
  const visibleSections =
    state.macro === "all" ? SECTIONS : SECTIONS.filter((s) => s.macro === state.macro);
  if (state.sub !== "all" && !visibleSections.some((s) => s.id === state.sub)) {
    state.sub = "all";
  }

  const pills = [
    {
      id: "all",
      label:
        state.macro === "roupas"
          ? "Todas as Roupas"
          : state.macro === "tech"
          ? "Todos Tech & Games"
          : state.macro === "qol"
          ? "Toda Qualidade de Vida"
          : state.macro === "absurdas"
          ? "Todas as Absurdas"
          : "Todos os Blocos",
    },
    ...visibleSections.map((s) => ({
      id: s.id,
      label: `${s.shortLabel} (${PRODUCTS.filter((p) => p.section === s.id).length})`,
    })),
  ];

  document.getElementById("sub-pills").innerHTML = pills
    .map(
      (p) =>
        `<button type="button" class="sub-pill ${state.sub === p.id ? "active" : ""}" data-sub="${p.id}">${p.label}</button>`
    )
    .join("");

  document.getElementById("look-builder").classList.toggle("hidden", !["all", "roupas"].includes(state.macro));
}

function renderLookBuilder() {
  const slots = [
    { key: "calca", label: "1. Calça Preta" },
    { key: "camisa", label: "2. Camisa Branca" },
    { key: "cinto", label: "3. Cinto Preto" },
  ];
  let totalFinal = 0;
  let totalHist = 0;
  const coupons = new Map();

  slots.forEach((s) => {
    const p = PRODUCTS.find((x) => x.id === state.look[s.key]);
    const el = document.getElementById("slot-" + s.key);
    if (!p || !el) return;
    totalFinal += p.final;
    totalHist += p.hist;
    coupons.set(p.couponCode, p.store);
    el.innerHTML = `
      <div>
        <div class="slot-top">
          <span class="slot-label">${s.label}</span>
          <span class="slot-store">${p.store}</span>
        </div>
        <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="slot-title">${p.name} ↗</a>
      </div>
      <div class="slot-foot">
        <span style="color:var(--muted);text-decoration:line-through">${fmt(p.hist)}</span>
        <strong class="text-success">${fmt(p.final)}</strong>
      </div>
    `;
  });

  const saved = totalHist - totalFinal;
  const pct = Math.round((saved / totalHist) * 100);
  document.getElementById("look-total").textContent = fmt(totalFinal);
  document.getElementById("look-savings").textContent = `Média 3–5m: ${fmt(totalHist)} • Economia real de ${fmt(saved)} (-${pct}%)`;
  document.getElementById("look-coupons").innerHTML = [...coupons.entries()]
    .map(
      ([code, store]) =>
        `<button type="button" class="coupon-btn" data-copy="${code}" data-store="${store}" style="max-width:none">🎟️ ${store}: ${code}</button>`
    )
    .join("");
}

function getFilteredProducts() {
  const q = state.search.trim().toLowerCase();
  const list = PRODUCTS.filter((p) => {
    if (state.macro !== "all" && p.macro !== state.macro) return false;
    if (state.sub !== "all" && p.section !== state.sub) return false;
    if (state.store !== "all" && p.store !== state.store) return false;
    if (state.maxPrice < MAX_SLIDER && p.final > state.maxPrice) return false;
    if (state.chips.has("highlight") && !p.isHighlight) return false;
    if (state.chips.has("under100") && p.final > 100) return false;
    if (state.chips.has("under300") && p.final > 300) return false;
    if (state.chips.has("drop40") && dropPct(p) < 40) return false;
    if (state.chips.has("in_cart") && !state.cart.has(p.id)) return false;

    if (q) {
      const hay = `${p.name} ${p.store} ${p.seller} ${p.catLabel} ${p.coupon} ${p.couponNote || ""} ${p.size || ""} ${p.note}`.toLowerCase();
      return q.split(/\s+/).every((tok) => hay.includes(tok));
    }
    return true;
  });

  if (state.sort === "price_asc") list.sort((a, b) => a.final - b.final);
  else if (state.sort === "drop_desc") list.sort((a, b) => dropPct(b) - dropPct(a));
  else if (state.sort === "featured") list.sort((a, b) => (b.isHighlight ? 1 : 0) - (a.isHighlight ? 1 : 0) || dropPct(b) - dropPct(a));
  return list;
}

function renderCard(p) {
  const drop = dropPct(p);
  const barW = Math.max(12, Math.min(100, Math.round((p.final / p.hist) * 100)));
  const inCart = state.cart.has(p.id);
  const isLook = ["calca", "camisa", "cinto"].includes(p.section);
  const inLook = isLook && state.look[p.section] === p.id;

  return `
    <article class="product-card ${p.isHighlight ? "is-highlight" : ""} ${inCart ? "in-cart" : ""}">
      <div>
        <div class="card-ribbon">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.badge}</span>
          <span style="flex-shrink:0">-${drop}%</span>
        </div>

        <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="card-media">
          <img src="${p.img}" alt="${p.name}" loading="lazy" referrerpolicy="no-referrer" />
          <div class="media-badges-tl">
            <span class="badge-store">${p.store}</span>
            ${p.size ? `<span class="badge-size">Tam. ${p.size}</span>` : ""}
          </div>
          <span class="badge-direct">Página do Produto ↗</span>
        </a>

        <div class="card-body">
          <div class="seller-pill" title="${p.seller}">${p.seller}</div>
          <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="card-title">${p.name} ↗</a>

          <div class="hist-box">
            <div class="hist-row">
              <span>Média 3–5 meses: <s style="color:var(--fg)">${fmt(p.hist)}</s></span>
              <strong class="text-success">-${drop}% real</strong>
            </div>
            <div class="hist-row">
              <span>Piso histórico: <strong style="color:var(--fg)">${fmt(p.floor)}</strong></span>
              <span>Hoje: ${fmt(p.today)}</span>
            </div>
            <div class="hist-bar"><div style="width:${barW}%"></div></div>
          </div>

          <p class="card-note">${p.note}</p>
        </div>
      </div>

      <div class="card-foot">
        <div class="price-coupon-row">
          <div>
            <div class="price-today">Final c/ cupom validado</div>
            <div class="price-final">${fmt(p.final)}</div>
          </div>
          <button type="button" class="coupon-btn" data-copy="${p.couponCode}" data-store="${p.store}" title="Clique para copiar: ${p.coupon}">
            🎟️ ${p.coupon}
          </button>
        </div>
        ${p.couponNote && p.couponNote !== p.coupon ? `<div class="coupon-caption">Regra: ${p.couponNote}</div>` : ""}
        <div class="card-actions ${isLook ? "has-look" : ""}">
          <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Ir ao Produto ↗</a>
          <button type="button" class="btn btn-sm ${inCart ? "btn-success-soft" : "btn-outline-sm"}" data-cart="${p.id}" title="Simular no orçamento">
            ${inCart ? "✓ No Orçamento" : "+ 🛒"}
          </button>
          ${isLook ? `<button type="button" class="btn btn-sm ${inLook ? "btn-success-soft" : "btn-outline-sm"}" data-look="${p.section}:${p.id}" title="Escolher para o Look">${inLook ? "✓ Look" : "+ Look"}</button>` : ""}
        </div>
      </div>
    </article>
  `;
}

function renderCatalog() {
  const filtered = getFilteredProducts();
  const hasFilters =
    state.macro !== "all" ||
    state.sub !== "all" ||
    state.store !== "all" ||
    state.search.trim() !== "" ||
    state.maxPrice < MAX_SLIDER ||
    state.chips.size > 0;

  document.getElementById("results-meta").innerHTML = `
    <span>Exibindo <strong>${filtered.length}</strong> de ${PRODUCTS.length} ofertas auditadas</span>
    ${hasFilters ? `<button type="button" id="reset-filters-btn" class="reset-link">Limpar todos os filtros</button>` : ""}
  `;

  const root = document.getElementById("catalog-root");
  if (!filtered.length) {
    root.innerHTML = `
      <div class="empty-state">
        <p style="font-size:16px;font-weight:700;color:var(--fg);margin:0 0 6px">Nenhuma oferta encontrada com esses filtros</p>
        <p style="margin:0 0 14px">Tente limpar a pesquisa ou ampliar o limite de preço.</p>
        <button type="button" id="empty-reset-btn" class="btn btn-primary btn-sm">Mostrar todas as ofertas</button>
      </div>`;
    return;
  }

  const blocks = SECTIONS.map((sec) => ({
    sec,
    items: filtered.filter((p) => p.section === sec.id),
  })).filter((b) => b.items.length > 0);

  root.innerHTML = blocks
    .map(
      ({ sec, items }) => `
      <section class="cat-section" id="sec-${sec.id}">
        <div class="sec-header">
          <div class="sec-title-wrap">
            <span class="sec-macro-tag">${sec.macroLabel}</span>
            <h2>${sec.title}</h2>
            <p>${sec.desc}</p>
          </div>
          <span class="sec-count">${items.length} oferta${items.length > 1 ? "s" : ""}</span>
        </div>
        <div class="cards-grid">${items.map(renderCard).join("")}</div>
      </section>`
    )
    .join("");
}

function renderBudget() {
  const selectedItems = PRODUCTS.filter((p) => state.cart.has(p.id));
  const totalSelected = selectedItems.reduce((s, p) => s + p.final, 0);
  const totalSavings = selectedItems.reduce((s, p) => s + (p.hist - p.final), 0);
  const remaining = state.budget - totalSelected;
  const pct = Math.min(100, Math.round((totalSelected / Math.max(1, state.budget)) * 100));

  document.getElementById("cart-count-pill").textContent = selectedItems.length;
  document.getElementById("hero-budget").textContent = fmt(state.budget);
  const heroRem = document.getElementById("hero-remaining");
  heroRem.textContent = fmt(remaining);
  heroRem.className = remaining < 0 ? "text-danger" : "text-success";

  document.getElementById("budget-input").value = state.budget;
  document.getElementById("drawer-selected").textContent = fmt(totalSelected);
  const dRem = document.getElementById("drawer-remaining");
  dRem.textContent = fmt(remaining);
  dRem.className = remaining < 0 ? "text-danger" : "text-success";
  document.getElementById("drawer-savings").textContent = fmt(totalSavings);

  const bar = document.getElementById("budget-progress-bar");
  bar.style.width = `${pct}%`;
  bar.style.background = remaining < 0 ? "var(--danger)" : pct > 80 ? "var(--warn)" : "var(--success)";

  const listEl = document.getElementById("drawer-items");
  if (!selectedItems.length) {
    listEl.innerHTML = `<div class="empty-state" style="padding:24px 14px"><p style="margin:0;font-size:13px">Nenhum item selecionado ainda.<br/>Clique em <strong>+ 🛒</strong> em qualquer oferta para simular seu orçamento.</p></div>`;
    return;
  }
  listEl.innerHTML = selectedItems
    .map(
      (p) => `
      <div class="drawer-item">
        <img src="${p.img}" alt="${p.name}" referrerpolicy="no-referrer" />
        <div class="drawer-item-info">
          <a href="${p.url}" target="_blank" rel="noopener noreferrer"><strong>${p.name} ↗</strong></a>
          <small>${p.store} • <span class="text-success" style="font-weight:700">${fmt(p.final)}</span> • 🎟️ ${p.couponCode}</small>
        </div>
        <button type="button" class="btn-icon" style="width:30px;height:30px;font-size:12px" data-cart="${p.id}" aria-label="Remover">✕</button>
      </div>`
    )
    .join("");
}

function renderAll() {
  document.querySelectorAll(".macro-tab").forEach((b) => b.classList.toggle("active", b.dataset.macro === state.macro));
  document.querySelectorAll(".chip").forEach((b) => b.classList.toggle("active", state.chips.has(b.dataset.chip)));
  document.getElementById("clear-search").classList.toggle("hidden", !state.search);
  renderKPIs();
  renderSubPills();
  renderLookBuilder();
  renderCatalog();
  renderBudget();
}

function resetFilters() {
  state.macro = "all";
  state.sub = "all";
  state.store = "all";
  state.search = "";
  state.maxPrice = MAX_SLIDER;
  state.chips.clear();
  document.getElementById("global-search").value = "";
  document.getElementById("store-select").value = "all";
  document.getElementById("max-price-slider").value = String(MAX_SLIDER);
  document.getElementById("max-price-label").textContent = "Sem limite";
  renderAll();
}

function toggleDrawer(open) {
  const drawer = document.getElementById("budget-drawer");
  const back = document.getElementById("drawer-backdrop");
  drawer.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  back.classList.toggle("hidden", !open);
}

// Events
document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
document.getElementById("open-budget-btn").addEventListener("click", () => toggleDrawer(true));
document.getElementById("close-budget-btn").addEventListener("click", () => toggleDrawer(false));
document.getElementById("drawer-backdrop").addEventListener("click", () => toggleDrawer(false));

document.getElementById("global-search").addEventListener("input", (e) => {
  state.search = e.target.value;
  renderAll();
});
document.getElementById("clear-search").addEventListener("click", () => {
  state.search = "";
  document.getElementById("global-search").value = "";
  renderAll();
});
document.getElementById("store-select").addEventListener("change", (e) => {
  state.store = e.target.value;
  renderAll();
});
document.getElementById("sort-select").addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderAll();
});
document.getElementById("max-price-slider").addEventListener("input", (e) => {
  const v = Number(e.target.value);
  state.maxPrice = v;
  document.getElementById("max-price-label").textContent = v >= MAX_SLIDER ? "Sem limite" : `Até ${fmt(v)}`;
  renderAll();
});
document.getElementById("budget-input").addEventListener("change", (e) => {
  const v = Math.max(100, Number(e.target.value) || 1500);
  state.budget = v;
  saveState();
  renderBudget();
});
document.getElementById("clear-cart-btn").addEventListener("click", () => {
  state.cart.clear();
  saveState();
  renderAll();
  showToast("Simulação limpa");
});
document.getElementById("add-look-to-cart").addEventListener("click", () => {
  Object.values(state.look).forEach((id) => state.cart.add(id));
  saveState();
  renderAll();
  showToast("👔 Look Esporte Fino adicionado ao simulador!");
});

document.addEventListener("click", (e) => {
  const macroBtn = e.target.closest(".macro-tab");
  if (macroBtn) {
    state.macro = macroBtn.dataset.macro;
    state.sub = "all";
    renderAll();
    return;
  }
  const subBtn = e.target.closest(".sub-pill");
  if (subBtn) {
    state.sub = subBtn.dataset.sub;
    renderAll();
    return;
  }
  const chipBtn = e.target.closest(".chip");
  if (chipBtn) {
    const k = chipBtn.dataset.chip;
    state.chips.has(k) ? state.chips.delete(k) : state.chips.add(k);
    renderAll();
    return;
  }
  const presetBtn = e.target.closest("[data-preset]");
  if (presetBtn) {
    const pr = presetBtn.dataset.preset;
    if (pr === "mix") state.look = { calca: "v3", camisa: "v1", cinto: "v2" };
    if (pr === "cea") state.look = { calca: "v4", camisa: "v7", cinto: "v17" };
    if (pr === "riachuelo") state.look = { calca: "v3", camisa: "v6", cinto: "v8" };
    if (pr === "renner") state.look = { calca: "v19", camisa: "v20", cinto: "v21" };
    renderAll();
    showToast("Combo aplicado ao Montador de Look");
    return;
  }
  const copyBtn = e.target.closest("[data-copy]");
  if (copyBtn) {
    copyCoupon(copyBtn.dataset.copy, copyBtn.dataset.store);
    return;
  }
  const cartBtn = e.target.closest("[data-cart]");
  if (cartBtn) {
    const id = cartBtn.dataset.cart;
    if (state.cart.has(id)) {
      state.cart.delete(id);
      showToast("Removido do simulador");
    } else {
      state.cart.add(id);
      showToast("🛒 Adicionado ao simulador de orçamento");
    }
    saveState();
    renderAll();
    return;
  }
  const lookBtn = e.target.closest("[data-look]");
  if (lookBtn) {
    const [slot, id] = lookBtn.dataset.look.split(":");
    state.look[slot] = id;
    renderAll();
    showToast("Peça selecionada para o seu Look!");
    return;
  }
  if (e.target.id === "reset-filters-btn" || e.target.id === "empty-reset-btn") {
    resetFilters();
  }
});

document.addEventListener("keydown", (e) => {
  if ((e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) && document.activeElement.tagName !== "INPUT") {
    e.preventDefault();
    document.getElementById("global-search").focus();
  } else if (e.key === "Escape") {
    toggleDrawer(false);
    document.getElementById("global-search").blur();
  }
});

initTheme();
const lastUpdEl = document.getElementById("last-updated-pill");
if (lastUpdEl && PROJECT_CONFIG.lastUpdated) {
  lastUpdEl.textContent = `🔄 Atualizado em ${PROJECT_CONFIG.lastUpdated} • Links Diretos`;
}
populateStores();
startCountdown();
renderAll();
