/* =====================================================
   Marcia Medel — Corredora de Propiedades
   ===================================================== */

/* ===== Supabase ===== */
const SUPABASE_URL = "https://buskahfzatxlowafuidi.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1c2thaGZ6YXR4bG93YWZ1aWRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTU2NjMsImV4cCI6MjEwMDU5MTY2M30.scpUnxw_6yJAyNgyq2FyER-itC7h1Oi6ze6FQwA7TaU";
let sb = null;
try { sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch(e) { console.warn("Supabase no disponible:", e); }

/* ===== Datos de propiedades ===== */
let PROPIEDADES = [];

/* ===== Propiedades por defecto (mientras la BD esté vacía) ===== */
const PROPIEDADES_DEFAULT = [
  { id:0, tipo:"venta", precio:512500000, titulo:"Casa mediterránea con jardín", ubicacion:"Ñuñoa, Santiago", descripcion:"Hermosa casa mediterránea con amplios espacios, jardín trasero y estacionamiento para 2 autos.", dorms:4, banos:3, m2:180, img:"https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=70", galeria:["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=70","https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=70"] },
  { id:0, tipo:"venta", precio:364900000, titulo:"Departamento con vista despejada", ubicacion:"Providencia, Santiago", descripcion:"Departamento en piso alto con vista panorámica. Living-comedor amplio, cocina equipada y terraza.", dorms:3, banos:2, m2:110, img:"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=70", galeria:["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=70"] },
  { id:0, tipo:"arriendo", precio:750000, titulo:"Departamento luminoso y central", ubicacion:"Las Condes, Santiago", descripcion:"Departamento luminoso y completamente amoblado, ideal para profesionales.", dorms:2, banos:2, m2:78, img:"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=70", galeria:["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=70"] },
];

/* ===== Animaciones de aparición al hacer scroll ===== */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

/* ===== Formato de precios ===== */
const VALOR_UF = 41000;

function formatearCLP(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatPrecio(precio) {
  if (typeof precio === "number") {
    const clp = "$" + formatearCLP(precio);
    const uf = (precio / VALOR_UF).toFixed(1).replace(".", ",") + " UF";
    return { clp, uf };
  }
  return { clp: precio, uf: "" };
}

/* ===== Render de tarjetas ===== */
const grid = document.getElementById("propGrid");

function renderPropiedades() {
  if (!grid) return;
  grid.innerHTML = PROPIEDADES.map((p) => {
    const pr = formatPrecio(p.precio);
    return `
    <div class="card reveal" data-tipo="${p.tipo}" data-id="${p.id}" style="cursor:pointer">
      <div class="card__media">
        <img src="${p.img}" alt="${p.titulo} — ${p.ubicacion}" loading="lazy" />
        <span class="card__badge ${p.tipo === "arriendo" ? "card__badge--arriendo" : ""}">
          ${p.tipo === "arriendo" ? "Arriendo" : "Venta"}
        </span>
      </div>
      <div class="card__body">
        <span class="card__price">${pr.clp}</span>
        ${pr.uf ? '<span class="card__price-uf">' + pr.uf + '</span>' : ''}
        <span class="card__title">${p.titulo}</span>
        <span class="card__location">${p.ubicacion}</span>
        <div class="card__specs">
          <span>${p.dorms} dorm.</span>
          <span>${p.banos} baños</span>
          <span>${p.m2} m²</span>
        </div>
      </div>
    </div>`;
  }).join("");

  grid.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", () => {
      const id = Number(card.dataset.id);
      const prop = PROPIEDADES.find(p => p.id === id);
      if (prop) abrirDetalle(prop);
    });
  });

  document.querySelectorAll(".card.reveal:not(.is-visible)").forEach((el) => observer.observe(el));
}

/* ===== Cargar propiedades desde Supabase ===== */
async function cargarPropiedades() {
  if (sb) {
    try {
      const { data, error } = await sb
        .from("propiedades")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data && data.length) {
        PROPIEDADES = data;
      } else {
        PROPIEDADES = PROPIEDADES_DEFAULT;
      }
    } catch (e) {
      PROPIEDADES = PROPIEDADES_DEFAULT;
    }
  } else {
    PROPIEDADES = PROPIEDADES_DEFAULT;
  }
  renderPropiedades();
}

cargarPropiedades();

/* ===== Modal detalle propiedad ===== */
let galeriaIndex = 0;
let galeriaActual = [];

function abrirDetalle(p) {
  const modal = document.getElementById("propModal");
  if (!modal) return;

  galeriaActual = p.galeria && p.galeria.length ? p.galeria : [p.img];
  galeriaIndex = 0;

  document.getElementById("modalImg").src = galeriaActual[0];
  document.getElementById("modalBadge").textContent = p.tipo === "arriendo" ? "Arriendo" : "Venta";
  document.getElementById("modalBadge").className = "prop-modal__badge" + (p.tipo === "arriendo" ? " prop-modal__badge--arriendo" : "");
  const pr = formatPrecio(p.precio);
  document.getElementById("modalPrecio").innerHTML = pr.clp + (pr.uf ? ' <span style="font-size:.75em;opacity:.6">' + pr.uf + '</span>' : '');
  document.getElementById("modalTitulo").textContent = p.titulo;
  document.getElementById("modalUbicacion").textContent = p.ubicacion;
  document.getElementById("modalDesc").textContent = p.descripcion || "";
  document.getElementById("modalDorms").textContent = p.dorms + " dorm.";
  document.getElementById("modalBanos").textContent = p.banos + " baños";
  document.getElementById("modalM2").textContent = p.m2 + " m²";
  document.getElementById("modalCounter").textContent = "1 / " + galeriaActual.length;

  const thumbs = document.getElementById("modalThumbs");
  thumbs.innerHTML = galeriaActual.map((img, i) => `
    <img src="${img}" class="prop-modal__thumb ${i === 0 ? "is-active" : ""}" data-i="${i}" alt="Foto ${i + 1}" loading="lazy">
  `).join("");
  thumbs.querySelectorAll("img").forEach(t => {
    t.addEventListener("click", () => irAFoto(Number(t.dataset.i)));
  });

  actualizarFlechas();
  modal.classList.add("is-open");
  document.body.style.overflow = "hidden";
}

function cerrarDetalle() {
  const modal = document.getElementById("propModal");
  modal.classList.remove("is-open");
  document.body.style.overflow = "";
}

function irAFoto(i) {
  galeriaIndex = i;
  document.getElementById("modalImg").src = galeriaActual[i];
  document.getElementById("modalCounter").textContent = (i + 1) + " / " + galeriaActual.length;
  document.querySelectorAll(".prop-modal__thumb").forEach((t, idx) => {
    t.classList.toggle("is-active", idx === i);
  });
  actualizarFlechas();
}

function fotoAnterior() {
  if (galeriaIndex > 0) irAFoto(galeriaIndex - 1);
}

function fotoSiguiente() {
  if (galeriaIndex < galeriaActual.length - 1) irAFoto(galeriaIndex + 1);
}

function actualizarFlechas() {
  const prev = document.getElementById("modalPrev");
  const next = document.getElementById("modalNext");
  if (prev) prev.style.opacity = galeriaIndex === 0 ? "0.3" : "1";
  if (next) next.style.opacity = galeriaIndex === galeriaActual.length - 1 ? "0.3" : "1";
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") cerrarDetalle();
  if (e.key === "ArrowLeft") fotoAnterior();
  if (e.key === "ArrowRight") fotoSiguiente();
});

/* ===== Filtros ===== */
const filtros = document.querySelectorAll(".filter");

filtros.forEach((btn) => {
  btn.addEventListener("click", () => {
    filtros.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");

    const filtro = btn.dataset.filter;
    grid.querySelectorAll(".card").forEach((card) => {
      const visible = filtro === "todas" || card.dataset.tipo === filtro;
      card.classList.toggle("is-hidden", !visible);
    });
  });
});

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ===== Navbar flotante al hacer scroll ===== */
const headerWrap = document.querySelector(".header-wrap");

if (headerWrap) {
  window.addEventListener("scroll", () => {
    headerWrap.classList.toggle("is-scrolled", window.scrollY > 80);
  }, { passive: true });
}

/* ===== Menú móvil ===== */
function setupMobileNav(toggleId, navId) {
  const toggle = document.getElementById(toggleId);
  const navEl = document.getElementById(navId);
  if (!toggle || !navEl) return;

  toggle.addEventListener("click", () => {
    const open = navEl.classList.toggle("is-open");
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });

  navEl.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navEl.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

setupMobileNav("topbarToggle", "topbarNav");
setupMobileNav("floatToggle", "floatNav");

/* ===== Formulario de contacto (demo) ===== */
const form = document.getElementById("contactForm");
const formOk = document.getElementById("formOk");

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    form.reset();
    formOk.hidden = false;
    setTimeout(() => (formOk.hidden = true), 6000);
  });
}
