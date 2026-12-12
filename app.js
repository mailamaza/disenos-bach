const WHATSAPP_NUMBER = "5493878271307";
const CART_STORAGE_KEY = "disenos-bach-cart";

const products = [
  {
    id: "cartera-roma",
    name: "Cartera Roma",
    category: "Carteras",
    detail: "Cuero suela · Mediana",
    price: 48500,
    tag: "Más elegido",
    image: "assets/cartera-roma.svg",
    alt: "Cartera color suela con diseño clásico",
  },
  {
    id: "bolso-nomade",
    name: "Bolso Nómade",
    category: "Bolsos",
    detail: "Lona y cuero · Amplio",
    price: 62900,
    tag: "Nuevo",
    image: "assets/bolso-nomade.svg",
    alt: "Bolso amplio en tonos neutros",
  },
  {
    id: "cartera-luna",
    name: "Cartera Luna",
    category: "Carteras",
    detail: "Eco cuero · Bandolera",
    price: 39700,
    tag: "",
    image: "assets/cartera-luna.svg",
    alt: "Cartera bandolera elegante",
  },
  {
    id: "billetera-alma",
    name: "Billetera Alma",
    category: "Billeteras",
    detail: "Textura suave · Compacta",
    price: 21900,
    tag: "",
    image: "assets/billetera-alma.svg",
    alt: "Billetera compacta de color neutro",
  },
  {
    id: "bolso-olivia",
    name: "Bolso Olivia",
    category: "Bolsos",
    detail: "Cuero vegano · Diario",
    price: 54400,
    tag: "Favorito",
    image: "assets/bolso-olivia.svg",
    alt: "Bolso de mano con detalles cuidados",
  },
  {
    id: "cartera-mora",
    name: "Cartera Mora",
    category: "Carteras",
    detail: "Eco cuero · Bandolera",
    price: 43200,
    tag: "",
    image: "assets/cartera-mora.svg",
    alt: "Cartera bandolera en tono oscuro",
  },
  {
    id: "billetera-nina",
    name: "Billetera Nina",
    category: "Billeteras",
    detail: "Cuero vegano · Con cierre",
    price: 24500,
    tag: "",
    image: "assets/billetera-nina.svg",
    alt: "Billetera pequeña con cierre",
  },
  {
    id: "bolso-cala",
    name: "Bolso Cala",
    category: "Bolsos",
    detail: "Textil natural · Liviano",
    price: 57800,
    tag: "Nuevo",
    image: "assets/bolso-cala.svg",
    alt: "Bolso de estilo casual para todos los días",
  },
];

const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#product-search");
const emptyState = document.querySelector("#empty-state");
const cartDrawer = document.querySelector("#cart-drawer");
const cartBackdrop = document.querySelector("#cart-backdrop");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartFooter = document.querySelector("#cart-footer");
const toast = document.querySelector("#toast");
let activeCategory = "Todos";
let cart = loadCart();
let toastTimeout;

function formatPrice(price) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(price);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) =>
      products.some((product) => product.id === item.id) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    );
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function renderProducts() {
  const search = searchInput.value.trim().toLocaleLowerCase("es");
  const filtered = products.filter((product) => {
    const matchesCategory = activeCategory === "Todos" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category} ${product.detail}`
      .toLocaleLowerCase("es")
      .includes(search);
    return matchesCategory && matchesSearch;
  });

  productGrid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-photo">
        <img src="${product.image}" alt="${product.alt}" loading="lazy" />
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <button class="add-button" type="button" data-add="${product.id}" aria-label="Agregar ${product.name} al carrito">+</button>
      </div>
      <div class="product-info">
        <div><h3>${product.name}</h3><p>${product.detail}</p></div>
        <span class="product-price">${formatPrice(product.price)}</span>
      </div>
    </article>
  `).join("");
  emptyState.hidden = filtered.length !== 0;
}

function updateCart() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);
  document.querySelector("#cart-count").textContent = totalQuantity;
  document.querySelector("#drawer-count").textContent = `(${totalQuantity})`;
  document.querySelector("#cart-total").textContent = formatPrice(subtotal);
  cartEmpty.hidden = totalQuantity > 0;
  cartFooter.hidden = totalQuantity === 0;

  cartItems.innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `
      <article class="cart-item">
        <img src="${product.image}" alt="" />
        <div>
          <h3>${product.name}</h3>
          <p>${formatPrice(product.price)}</p>
          <div class="quantity" aria-label="Cantidad de ${product.name}">
            <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Quitar una unidad">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Agregar una unidad">+</button>
          </div>
        </div>
        <span class="cart-item-price">${formatPrice(product.price * item.quantity)}</span>
      </article>
    `;
  }).join("");

  const orderLines = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `• ${product.name} x${item.quantity} — ${formatPrice(product.price * item.quantity)}`;
  });
  const message = `Hola, Diseños Bach. Quiero hacer este pedido:\n${orderLines.join("\n")}\n\nSubtotal: ${formatPrice(subtotal)}\n¿Me cuentan disponibilidad y opciones de envío?`;
  document.querySelector("#checkout-link").href =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  saveCart();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function openCart() {
  cartDrawer.classList.add("open");
  cartBackdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("cart-open");
  document.querySelector("#close-cart").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartBackdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("cart-open");
  document.querySelector("#open-cart").focus();
}

document.querySelector("#year").textContent = new Date().getFullYear();
document.querySelector("#contact-link").href =
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola, Diseños Bach. Quería hacer una consulta.")}`;
renderProducts();
updateCart();

document.querySelector(".category-tabs").addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".category-tab").forEach((tab) => {
    tab.classList.toggle("active", tab === button);
  });
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const existing = cart.find((item) => item.id === button.dataset.add);
  if (existing) existing.quantity += 1;
  else cart.push({ id: button.dataset.add, quantity: 1 });
  updateCart();
  showToast("Agregado a tu bolsa");
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const item = cart.find((entry) => entry.id === button.dataset.quantity);
  if (!item) return;
  item.quantity += Number(button.dataset.change);
  cart = cart.filter((entry) => entry.quantity > 0);
  updateCart();
});

document.querySelector("#open-cart").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
document.querySelector("#continue-shopping").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) closeCart();
});
