
    const isOutOfStock = Number(product.stock) <= 0;

    if (isOutOfStock) {
      card.classList.add("out-of-stock");
      stock.textContent = "♡ Stok habis";
    } else {
      stock.textContent = "♡ Stok tersedia: " + product.stock;
    }

    card.appendChild(stock);

    // TOMBOL KERANJANG
    const addButton = document.createElement("button");
    addButton.className = "add-to-cart";

    if (isOutOfStock) {
      addButton.textContent = "Stok Habis";
      addButton.disabled = true;
    } else {
      addButton.textContent = "Tambah ke Keranjang";

      addButton.onclick = () => {
        addToCart(product.id);
      };
    }

    card.appendChild(addButton);

    container.appendChild(card);
  });
}

// JALANKAN WEBSITE
async function startYupiStore() {
  await Promise.all([
    loadCategories(),
    loadProducts()
  ]);
}

startYupiStore();


// =================================
// YUPISTORE SHOPPING CART
// =================================

let cart = [];

function addToCart(productId) {
  const product = allProducts.find(
    item => item.id === productId
  );

  if (!product) return;

  if (Number(product.stock) <= 0) {
    alert("Maaf, stok produk sedang habis.");
    return;
  }

  const existing = cart.find(
    item => item.id === productId
  );

  if (existing) {
    if (existing.quantity >= Number(product.stock)) {
      alert("Jumlah melebihi stok tersedia.");
      return;
    }
    existing.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  renderCart();
}

function renderCart() {
  const items = document.getElementById("cart-items");
  const count = document.getElementById("cart-count");
  const totalElement = document.getElementById("cart-total");
  const empty = document.getElementById("cart-empty");

  if (!items || !count || !totalElement) return;

  items.innerHTML = "";

  let total = 0;
  let totalItems = 0;

  cart.forEach(item => {
    total += Number(item.price) * item.quantity;
    totalItems += item.quantity;

    const row = document.createElement("div");

    const name = document.createElement("p");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = formatPrice(item.price);

    const quantity = document.createElement("p");
    quantity.textContent = "Jumlah: " + item.quantity;

    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.onclick = () => changeQuantity(item.id, -1);

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.onclick = () => changeQuantity(item.id, 1);

    const remove = document.createElement("button");
    remove.textContent = "Hapus";
    remove.onclick = () => removeFromCart(item.id);

    row.append(name, price, minus, quantity, plus, remove);
    items.appendChild(row);
  });

  count.textContent = totalItems;
  totalElement.textContent = formatPrice(total);

  if (empty) {
    empty.hidden = cart.length > 0;
  }
}

function changeQuantity(productId, amount) {
  const item = cart.find(product => product.id === productId);
  if (!item) return;

  const newQuantity = item.quantity + amount;

  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }

  if (newQuantity > Number(item.stock)) {
    alert("Jumlah melebihi stok tersedia.");
    return;
  }

  item.quantity = newQuantity;
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  renderCart();
}

// BUKA DAN TUTUP KERANJANG
document.getElementById("cart-toggle").onclick = () => {
  const section = document.getElementById("cart-section");
  section.hidden = !section.hidden;
};


// =================================
// YUPISTORE WHATSAPP CHECKOUT
// =================================

// GANTI DENGAN NOMOR WHATSAPP ADMIN
const ADMIN_WHATSAPP = "085188166197";

// BUKA FORM CHECKOUT
document.getElementById("checkout-button").onclick = () => {
  if (cart.length === 0) {
    alert("Keranjang kamu masih kosong.");
    return;
  }

  const form = document.getElementById("checkout-form");
  form.hidden = false;
  form.scrollIntoView({ behavior: "smooth" });
};

// KIRIM PESAN KE WHATSAPP
document.getElementById("checkout-form").addEventListener("submit", function(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Keranjang kamu masih kosong.");
    return;
  }

  const name = document.getElementById("customer-name").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const note = document.getElementById("customer-note").value.trim();

  let total = 0;

  let message = 
    "🛍️ *PESANAN BARU YUPISTORE*\n\n" +
    "Nama: " + name + "\n" +
    "WhatsApp: " + phone + "\n\n" +
    "*DETAIL PESANAN*\n";

  cart.forEach(item => {
    const subtotal = Number(item.price) * item.quantity;
    total += subtotal;

    message +=
      "\n• " + item.name +
      "\n  Jumlah: " + item.quantity +
      "\n  Harga: " + formatPrice(subtotal) + "\n";
  });

  message +=
    "\n*TOTAL: " + formatPrice(total) + "*" +
    "\n\nCatatan: " + (note || "-") +
    "\n\nTerima kasih telah berbelanja di YupiStore ♡";

  const adminNumber = ADMIN_WHATSAPP.replace(/\D/g, "");
  const internationalNumber = adminNumber.startsWith("0")
    ? "62" + adminNumber.slice(1)
    : adminNumber;

  if (!/^62\d{8,13}$/.test(internationalNumber)) {
    alert("Nomor WhatsApp admin belum diatur dengan benar.");
    return;
  }

  const whatsappURL =
  "https://wa.me/" +
  internationalNumber +
  "?text=" +
  encodeURIComponent(message);

window.location.href = whatsappURL;
});


renderCart();

// YUPISTORE 2027

const SUPABASE_URL =
  "https://uzwnihsvmyfcymcjdbtd.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_X6X68pSHwx4nx6BLyiIjWg_XWSfdqg0";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// FORMAT HARGA
function formatPrice(price) {
  return "Rp " + Number(price || 0).toLocaleString("id-ID");
}

// STATUS FILTER
let selectedCategory = "all";
let allProducts = [];

// MEMUAT KATEGORI
async function loadCategories() {
  const container = document.getElementById("categories");
  if (!container) return;

  container.innerHTML = "Memuat kategori...";

  const { data, error } = await db
    .from("categories")
    .select("id, name")
    .order("sort_order");

  if (error) {
    container.textContent = "Kategori gagal dimuat.";
    console.error(error);
    return;
  }

  container.innerHTML = "";

  // TOMBOL SEMUA PRODUK
  const allButton = document.createElement("button");
  allButton.textContent = "Semua Produk";
  allButton.className = "category-button active";

  allButton.onclick = () => {
    selectedCategory = "all";
    updateCategoryButtons(container, allButton);
    renderProducts();
  };

  container.appendChild(allButton);

  // TOMBOL SETIAP KATEGORI
  data.forEach(category => {
    const button = document.createElement("button");

    button.textContent = category.name;
    button.className = "category-button";

    button.onclick = () => {
      selectedCategory = category.id;
      updateCategoryButtons(container, button);
      renderProducts();
    };

    container.appendChild(button);
  });
}

// UPDATE TAMPILAN KATEGORI
function updateCategoryButtons(container, activeButton) {
  container.querySelectorAll("button").forEach(button => {
    button.classList.remove("active");
  });

  activeButton.classList.add("active");
}

// MEMUAT PRODUK DARI SUPABASE
async function loadProducts() {
  const message = document.getElementById("product-message");

  if (message) {
    message.textContent = "Memuat produk...";
  }

  const { data, error } = await db
    .from("products")
    .select("id, category_id, name, description, subcategory, server, price, stock, image_url, is_active, label")
    .eq("is_active", true);

  if (error) {
    if (message) {
      message.textContent = "Error: " + error.message;
    }
    console.error(error);
    return;
  }

  allProducts = data || [];
  renderProducts();
}

// MENAMPILKAN PRODUK
function renderProducts() {
  const container = document.getElementById("products");
  const message = document.getElementById("product-message");

  if (!container || !message) return;

  container.innerHTML = "";

  let filteredProducts = allProducts;

  if (selectedCategory !== "all") {
    filteredProducts = allProducts.filter(product =>
      product.category_id === selectedCategory
    );
  }

  if (filteredProducts.length === 0) {
    message.textContent = "Belum ada produk di kategori ini.";
    return;
  }

  message.textContent = "";

  filteredProducts.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    // LABEL PRODUK
if (product.label) {
  const badge = document.createElement("span");
  badge.className = "product-label";
  badge.textContent = product.label;
  card.appendChild(badge);
}

    if (product.image_url) {
      const img = document.createElement("img");
      img.src = product.image_url;
      img.alt = product.name;
      card.appendChild(img);
    }

    const name = document.createElement("h3");
    name.textContent = product.name;
    card.appendChild(name);

    if (product.description) {
      const description = document.createElement("p");
      description.textContent = product.description;
      card.appendChild(description);
    }

    if (product.subcategory || product.server) {
      const detail = document.createElement("p");
      detail.textContent = [
        product.subcategory,
        product.server
      ].filter(Boolean).join(" • ");

      card.appendChild(detail);
    }

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = formatPrice(product.price);
    card.appendChild(price);

    
const stock = document.createElement("p");
stock.textContent = "Stok: " + product.stock;
card.appendChild(stock);

// TOMBOL TAMBAH KE KERANJANG
const addButton = document.createElement("button");
addButton.textContent = "Tambah ke Keranjang";
addButton.className = "add-to-cart";

addButton.onclick = () => {
  addToCart(product.id);
};

card.appendChild(addButton);

container.appendChild(card);

  });
}

// JALANKAN WEBSITE
async function startYupiStore() {
  await Promise.all([
    loadCategories(),
    loadProducts()
  ]);
}

startYupiStore();


// =================================
// YUPISTORE SHOPPING CART
// =================================

let cart = [];

function addToCart(productId) {
  const product = allProducts.find(
    item => item.id === productId
  );

  if (!product) return;

  if (Number(product.stock) <= 0) {
    alert("Maaf, stok produk sedang habis.");
    return;
  }

  const existing = cart.find(
    item => item.id === productId
  );

  if (existing) {
    if (existing.quantity >= Number(product.stock)) {
      alert("Jumlah melebihi stok tersedia.");
      return;
    }
    existing.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  renderCart();
}

function renderCart() {
  const items = document.getElementById("cart-items");
  const count = document.getElementById("cart-count");
  const totalElement = document.getElementById("cart-total");
  const empty = document.getElementById("cart-empty");

  if (!items || !count || !totalElement) return;

  items.innerHTML = "";

  let total = 0;
  let totalItems = 0;

  cart.forEach(item => {
    total += Number(item.price) * item.quantity;
    totalItems += item.quantity;

    const row = document.createElement("div");

    const name = document.createElement("p");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.textContent = formatPrice(item.price);

    const quantity = document.createElement("p");
    quantity.textContent = "Jumlah: " + item.quantity;

    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.onclick = () => changeQuantity(item.id, -1);

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.onclick = () => changeQuantity(item.id, 1);

    const remove = document.createElement("button");
    remove.textContent = "Hapus";
    remove.onclick = () => removeFromCart(item.id);

    row.append(name, price, minus, quantity, plus, remove);
    items.appendChild(row);
  });

  count.textContent = totalItems;
  totalElement.textContent = formatPrice(total);

  if (empty) {
    empty.hidden = cart.length > 0;
  }
}

function changeQuantity(productId, amount) {
  const item = cart.find(product => product.id === productId);
  if (!item) return;

  const newQuantity = item.quantity + amount;

  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }

  if (newQuantity > Number(item.stock)) {
    alert("Jumlah melebihi stok tersedia.");
    return;
  }

  item.quantity = newQuantity;
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  renderCart();
}

// BUKA DAN TUTUP KERANJANG
document.getElementById("cart-toggle").onclick = () => {
  const section = document.getElementById("cart-section");
  section.hidden = !section.hidden;
};


// =================================
// YUPISTORE WHATSAPP CHECKOUT
// =================================

// GANTI DENGAN NOMOR WHATSAPP ADMIN
const ADMIN_WHATSAPP = "085188166197";

// BUKA FORM CHECKOUT
document.getElementById("checkout-button").onclick = () => {
  if (cart.length === 0) {
    alert("Keranjang kamu masih kosong.");
    return;
  }

  const form = document.getElementById("checkout-form");
  form.hidden = false;
  form.scrollIntoView({ behavior: "smooth" });
};

// KIRIM PESAN KE WHATSAPP
document.getElementById("checkout-form").addEventListener("submit", function(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Keranjang kamu masih kosong.");
    return;
  }

  const name = document.getElementById("customer-name").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const note = document.getElementById("customer-note").value.trim();

  let total = 0;

  let message = 
    "🛍️ *PESANAN BARU YUPISTORE*\n\n" +
    "Nama: " + name + "\n" +
    "WhatsApp: " + phone + "\n\n" +
    "*DETAIL PESANAN*\n";

  cart.forEach(item => {
    const subtotal = Number(item.price) * item.quantity;
    total += subtotal;

    message +=
      "\n• " + item.name +
      "\n  Jumlah: " + item.quantity +
      "\n  Harga: " + formatPrice(subtotal) + "\n";
  });

  message +=
    "\n*TOTAL: " + formatPrice(total) + "*" +
    "\n\nCatatan: " + (note || "-") +
    "\n\nTerima kasih telah berbelanja di YupiStore ♡";

  const adminNumber = ADMIN_WHATSAPP.replace(/\D/g, "");
  const internationalNumber = adminNumber.startsWith("0")
    ? "62" + adminNumber.slice(1)
    : adminNumber;

  if (!/^62\d{8,13}$/.test(internationalNumber)) {
    alert("Nomor WhatsApp admin belum diatur dengan benar.");
    return;
  }

  const whatsappURL =
  "https://wa.me/" +
  internationalNumber +
  "?text=" +
  encodeURIComponent(message);

window.location.href = whatsappURL;
});


renderCart();
