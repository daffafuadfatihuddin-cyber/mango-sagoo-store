const products = {
  classic: { name: "Classic Mango Sago", price: 18000 },
  cheese: { name: "Cheese Mango Sago", price: 22000 },
  extra: { name: "Extra Mango Sago", price: 25000 },
  milk: { name: "Mango Milk", price: 15000 }
};

const cart = {};
const rupiah = value => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(value);

const cartCount = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const checkoutButton = document.getElementById("checkout-button");
const drawer = document.getElementById("cart-drawer");
const backdrop = document.getElementById("drawer-backdrop");

function addToCart(id) {
  if (!products[id]) return;
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  openCart();
}

function changeQuantity(id, amount) {
  if (!cart[id]) return;
  cart[id] += amount;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function renderCart() {
  const entries = Object.entries(cart);
  const count = entries.reduce((sum, [, qty]) => sum + qty, 0);
  const total = entries.reduce((sum, [id, qty]) => sum + products[id].price * qty, 0);

  cartCount.textContent = count;
  cartTotal.textContent = rupiah(total);
  checkoutButton.disabled = count === 0;

  if (!entries.length) {
    cartItems.innerHTML = '<p class="cart-empty">Keranjangmu masih kosong. Yuk pilih dessert favoritmu! 🥭</p>';
    return;
  }

  cartItems.innerHTML = entries.map(([id, qty]) => {
    const item = products[id];
    return `<div class="cart-line">
      <div><h4>${item.name}</h4><small>${rupiah(item.price)} / item</small></div>
      <div class="quantity-controls">
        <button type="button" data-action="minus" data-id="${id}" aria-label="Kurangi ${item.name}">−</button>
        <span>${qty}</span>
        <button type="button" data-action="plus" data-id="${id}" aria-label="Tambah ${item.name}">+</button>
      </div>
    </div>`;
  }).join("");
}

function openCart() {
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  backdrop.classList.add("show");
}

function closeCart() {
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  backdrop.classList.remove("show");
}

document.querySelectorAll(".add-button").forEach(button => {
  button.addEventListener("click", () => addToCart(button.dataset.id));
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  changeQuantity(button.dataset.id, button.dataset.action === "plus" ? 1 : -1);
});

document.getElementById("open-cart").addEventListener("click", openCart);
document.getElementById("close-cart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);

document.querySelectorAll(".filter-chip").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.remove("active"));
    button.classList.add("active");
    filterProducts();
  });
});

document.getElementById("product-search").addEventListener("input", filterProducts);

function filterProducts() {
  const activeFilter = document.querySelector(".filter-chip.active")?.dataset.filter || "all";
  const query = document.getElementById("product-search").value.trim().toLowerCase();
  let visible = 0;

  document.querySelectorAll(".product-card").forEach(card => {
    const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
    const matchesSearch = card.dataset.name.includes(query);
    const show = matchesCategory && matchesSearch;
    card.hidden = !show;
    if (show) visible++;
  });
  document.getElementById("empty-state").hidden = visible !== 0;
}

const modal = document.getElementById("order-modal");
const summary = document.getElementById("order-summary");

checkoutButton.addEventListener("click", () => {
  const lines = Object.entries(cart).map(([id, qty]) =>
    `- ${products[id].name} x${qty} = ${rupiah(products[id].price * qty)}`
  );
  const total = Object.entries(cart).reduce((sum, [id, qty]) => sum + products[id].price * qty, 0);
  summary.value = `PESANAN MANGO SAGO STORE\n\n${lines.join("\n")}\n\nTotal: ${rupiah(total)}\n\nNama pemesan: \nAlamat/pengambilan: \nCatatan: `;
  modal.hidden = false;
});

document.getElementById("close-modal").addEventListener("click", () => { modal.hidden = true; });
modal.addEventListener("click", event => { if (event.target === modal) modal.hidden = true; });

document.getElementById("copy-order").addEventListener("click", async () => {
  const feedback = document.getElementById("copy-feedback");
  try {
    await navigator.clipboard.writeText(summary.value);
    feedback.textContent = "Ringkasan berhasil disalin. Kamu bisa mengirimkannya ke penjual.";
  } catch {
    summary.select();
    document.execCommand("copy");
    feedback.textContent = "Pilih dan salin ringkasan pesanan di atas.";
  }
});

document.getElementById("year").textContent = new Date().getFullYear();
renderCart();
