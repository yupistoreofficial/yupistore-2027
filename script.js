
// =====================================
// YUPISTORE 2027 — WEBSITE FINAL
// =====================================

const SUPABASE_URL =
  "https://uzwnihsvmyfcymcjdbtd.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_X6X68pSHwx4nx6BLyiIjWg_XWSfdqg0";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// =====================================
// DATA WEBSITE
// =====================================

let selectedCategory = "all";
let allProducts = [];
let categoryNamesById = {};
let cart = [];
let isStoreOpen = false;

const ADMIN_WHATSAPP = "085188166197";

// =====================================
// FORMAT HARGA
// =====================================

function formatPrice(price) {
  return "Rp " + Number(price || 0).toLocaleString("id-ID");
}

// =====================================
// MEMUAT KATEGORI
// =====================================

async function loadCategories() {
  const container = document.getElementById("categories");
  if (!container) return;

  container.textContent = "Memuat kategori...";

  const { data, error } = await db
    .from("categories")
    .select("id, name")
    .order("sort_order");

  if (error) {
    container.textContent = "Kategori gagal dimuat.";
    console.error("Error kategori:", error);
    return;
  }

  container.innerHTML = "";
  categoryNamesById = {};

  (data || []).forEach(category => {
    categoryNamesById[category.id] = category.name;

    const button = document.createElement("button");

    button.textContent = category.name;
    button.className = "category-button";

    button.onclick = () => {
  selectedCategory = category.id;
  updateCategoryButtons(container, button);

  const productSection =
    document.getElementById("product-section");

  if (productSection) {
    productSection.hidden = false;
    renderProducts();

    productSection.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
};

container.appendChild(button);
});
}

// =====================================
// UPDATE TOMBOL KATEGORI
// =====================================

function updateCategoryButtons(container, activeButton) {
  container.querySelectorAll("button").forEach(button => {
    button.classList.remove("active");
  });

  activeButton.classList.add("active");
}

// =====================================
// MEMUAT PRODUK
// =====================================

async function loadProducts() {
  const message = document.getElementById("product-message");

  if (message) message.textContent = "Memuat produk...";

  const { data, error } = await db
    .from("products")
    .select(
      "id, category_id, name, description, server, price, stock, image_url, is_active, label"
    )
    .eq("is_active", true);

  if (error) {
    if (message) {
      message.textContent = "Produk gagal dimuat: " + error.message;
    }
    console.error(error);
    return;
  }

  allProducts = data || [];
  renderFeaturedProducts();
  renderProducts();
}
// =====================================
// MENAMPILKAN PRODUK
// =====================================

function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";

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
    img.loading = "lazy";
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
  stock.className = "product-stock";
  const isOutOfStock = Number(product.stock) <= 0;

  if (isOutOfStock) {
    card.classList.add("out-of-stock");
    stock.textContent = "♡ Stok habis";
  } else {
    stock.textContent = "♡ Stok tersedia: " + product.stock;
  }

  card.appendChild(stock);

  const addButton = document.createElement("button");
  addButton.className = "add-to-cart";

  if (!isStoreOpen) {
    addButton.textContent = "Toko Sedang Tutup";
    addButton.disabled = true;
  } else if (isOutOfStock) {
    addButton.textContent = "Stok Habis";
    addButton.disabled = true;
  } else {
    addButton.textContent = "Tambah ke Keranjang";
    addButton.onclick = () => addToCart(product.id);
  }

  card.appendChild(addButton);
  return card;
}

function renderProductList(container, products, message, emptyText) {
  if (!container || !message) return;

  container.innerHTML = "";

  if (products.length === 0) {
    message.textContent = emptyText;
    return;
  }

  message.textContent = "";

  products.forEach(product => {
    container.appendChild(createProductCard(product));
  });
}

function renderFeaturedProducts() {
  const container = document.getElementById("featured-products");
  const message = document.getElementById("featured-message");

  const featured = allProducts.filter(product =>
    ["terlaris", "favorit"].includes(
      String(product.label || "").trim().toLowerCase()
    )
  );

  renderProductList(
    container,
    featured,
    message,
    "Belum ada produk berlabel TERLARIS atau FAVORIT ♡"
  );
}

function renderProducts() {
  const container = document.getElementById("products");
  const message = document.getElementById("product-message");

  let filteredProducts = allProducts;

  if (selectedCategory !== "all") {
    filteredProducts = allProducts.filter(product =>
      product.category_id === selectedCategory
    );
  }

  renderProductList(
    container,
    filteredProducts,
    message,
    "Belum ada produk di kategori ini."
  );
}

const showAllButton = document.getElementById("show-all-products");

if (showAllButton) {
  showAllButton.onclick = () => {
    const productSection =
      document.getElementById("product-section");

    productSection.hidden = false;

    renderProducts();

    productSection.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    showAllButton.textContent = "Semua Produk Sudah Ditampilkan ♡";
  };
}

// =====================================
// KERANJANG BELANJA
// =====================================

function addToCart(productId) {
  if (!isStoreOpen) {
    alert("Maaf, YupiStore sedang tutup.");
    return;
  }

  const product = allProducts.find(
    item => item.id === productId
  );

  if (!product) return;

  const categoryName =
    (categoryNamesById[product.category_id] || "").toLowerCase();

  const isBadas = categoryName.includes("badas");
  const step = isBadas ? 10 : 1;

  if (Number(product.stock) < step) {
    alert("Stok tidak mencukupi jumlah minimum pembelian.");
    return;
  }

  const existing = cart.find(
    item => item.id === productId
  );

  if (existing) {
    if (existing.quantity + step > Number(product.stock)) {
      alert("Jumlah melebihi stok tersedia.");
      return;
    }

    existing.quantity += step;
  } else {
    cart.push({
      ...product,
      quantity: step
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
    row.className = "cart-item";

    const name = document.createElement("h3");
    name.className = "cart-item-name";
    name.textContent = item.name;

    const price = document.createElement("p");
    price.className = "cart-item-price";
    price.textContent = formatPrice(item.price);

    const actions = document.createElement("div");
    actions.className = "cart-item-actions";

    const minus = document.createElement("button");
    minus.className = "cart-minus";
    minus.textContent = "−";
    minus.onclick = () => changeQuantity(item.id, -1);

    const quantity = document.createElement("span");
    quantity.className = "cart-quantity";
    quantity.textContent = "Jumlah: " + item.quantity;

    const plus = document.createElement("button");
    plus.className = "cart-plus";
    plus.textContent = "+";
    plus.onclick = () => changeQuantity(item.id, 1);

    const remove = document.createElement("button");
    remove.className = "cart-remove";
    remove.textContent = "Hapus";
    remove.onclick = () => removeFromCart(item.id);

    actions.append(minus, quantity, plus, remove);
    row.append(name, price, actions);
    items.appendChild(row);
  });

  count.textContent = totalItems;
  totalElement.textContent = formatPrice(total);

  if (empty) empty.hidden = cart.length > 0;

  updateCheckoutFields();
}

function changeQuantity(productId, amount) {
  const item = cart.find(product => product.id === productId);
  if (!item) return;

  const categoryName =
    (categoryNamesById[item.category_id] || "").toLowerCase();

  const isBadas = categoryName.includes("badas");
  const step = isBadas ? 10 : 1;

  const newQuantity = item.quantity + (amount * step);

  if (isBadas && newQuantity < 10) {
    alert("Minimal pembelian Badas adalah 10 pcs.");
    return;
  }

  if (!isBadas && newQuantity <= 0) {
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

function updateCheckoutFields() {
  const emailField = document.getElementById("email-field");
  const tagField = document.getElementById("tag-field");
  const emailInput = document.getElementById("customer-email");
  const tagInput = document.getElementById("customer-tag");

  const cartCategories = cart.map(item =>
    (categoryNamesById[item.category_id] || "").trim().toLowerCase()
  );

  const needsEmail = cartCategories.some(category =>
  ["diamond", "coin", "voucher", "farmpass"].includes(category)
);

  const needsTag = cartCategories.some(category =>
  category.includes("badas") ||
  category.includes("set")
);

  if (emailField) emailField.hidden = !needsEmail;
  if (tagField) tagField.hidden = !needsTag;

  if (emailInput) {
    emailInput.required = needsEmail;
    if (!needsEmail) emailInput.value = "";
  }

  if (tagInput) {
    tagInput.required = needsTag;
    if (!needsTag) tagInput.value = "";
  }
}

// =====================================
// STATUS TOMBOL CHECKOUT
// =====================================

function updateCheckoutButton() {
  const button = document.getElementById("checkout-button");
  if (!button) return;

  button.disabled = !isStoreOpen;
  button.textContent = isStoreOpen
    ? "Lanjut Checkout"
    : "Toko Sedang Tutup";
}

// =====================================
// BUKA DAN TUTUP KERANJANG
// =====================================

const cartToggle = document.getElementById("cart-toggle");

if (cartToggle) {
  cartToggle.onclick = () => {
    const section = document.getElementById("cart-section");

    if (section) {
      section.hidden = !section.hidden;
    }
  };
}

// =====================================
// CHECKOUT
// =====================================

const checkoutButton =
  document.getElementById("checkout-button");

if (checkoutButton) {
  checkoutButton.onclick = () => {
    if (!isStoreOpen) {
      alert("Maaf, YupiStore sedang tutup.");
      return;
    }

    if (cart.length === 0) {
      alert("Keranjang kamu masih kosong.");
      return;
    }

    const form = document.getElementById("checkout-form");
    
    if (form) {
      updateCheckoutFields();
      form.hidden = false;
      form.scrollIntoView({ behavior: "smooth" });
    }
  };
}

// =====================================
// CHECKOUT YUPISTORE — FINAL
// =====================================

const checkoutForm =
  document.getElementById("checkout-form");

if (checkoutForm) {
  checkoutForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!isStoreOpen || cart.length === 0) {
      alert("Toko tutup atau keranjang kosong.");
      return;
    }

    const name =
      document.getElementById("customer-name").value.trim();

    const email =
      document.getElementById("customer-email").value.trim();

    const tag =
      document.getElementById("customer-tag").value.trim();

    const note =
      document.getElementById("customer-note").value.trim();

    updateCheckoutFields();

    const emailRequired =
      !document.getElementById("email-field").hidden;

    const tagRequired =
      !document.getElementById("tag-field").hidden;

    if (!name) {
      alert("Nickname game wajib diisi.");
      return;
    }

    if (emailRequired && !email) {
      alert("Email wajib diisi.");
      return;
    }

    if (tagRequired && !tag) {
      alert("Tagar wajib diisi.");
      return;
    }

    const button = document.getElementById("send-order");

    button.disabled = true;
    button.textContent = "Menyimpan pesanan...";

    try {
      const { data: orderId, error } = await db.rpc(
        "create_yupistore_order",
        {
          p_customer_name: name,
          p_customer_email: email,
          p_customer_tag: tag,
          p_items: cart.map(item => ({
            id: item.id,
            quantity: item.quantity
          }))
        }
      );

      if (error) throw error;

      let total = 0;

      let message =
        "🛍️ *PESANAN BARU YUPISTORE*\n\n" +
        "Nomor pesanan: " + orderId +
        "\nNickname Game: " + name;

      if (email) {
        message += "\nEmail: " + email;
      }

      if (tag) {
        message += "\nTagar: " + tag;
      }

      message += "\n\n*DETAIL PESANAN*\n";

      cart.forEach(item => {
        const subtotal = Number(item.price) * item.quantity;
        total += subtotal;

        message +=
          "\n• " + item.name +
          "\nJumlah: " + item.quantity +
          "\nHarga: " + formatPrice(subtotal) + "\n";
      });

      message +=
        "\n*TOTAL: " + formatPrice(total) + "*" +
        "\nCatatan: " + (note || "-") +
        "\n\nTerima kasih telah berbelanja di YupiStore ♡";

      const adminNumber = ADMIN_WHATSAPP.replace(/\D/g, "");

      const internationalNumber = adminNumber.startsWith("0")
        ? "62" + adminNumber.slice(1)
        : adminNumber;

      cart = [];
      renderCart();

      await loadProducts();

      window.location.href =
        "https://wa.me/" + internationalNumber +
        "?text=" + encodeURIComponent(message);

    } catch (error) {
      console.error("Checkout gagal:", error);
      alert("Checkout gagal: " + error.message);
    } finally {
      button.disabled = false;
      button.textContent = "Kirim Pesanan ke WhatsApp";
    }
  });
}

// =====================================
// STATUS DAN PENGUMUMAN TOKO
// =====================================

async function loadStoreSettings() {
  const announcementSection =
    document.getElementById("store-announcement");

  const announcementText =
    document.getElementById("store-announcement-text");

  const statusBanner =
    document.getElementById("store-status-banner");

  const statusText =
    document.getElementById("store-status-text");

  const { data, error } = await db
    .from("store_settings")
    .select("is_open, announcement")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    isStoreOpen = false;
    console.error("Gagal memuat pengaturan toko:", error);
  } else {
    isStoreOpen = data.is_open === true;
  }

  if (announcementSection && announcementText) {
    const announcement = data?.announcement?.trim() || "";
    announcementText.textContent = announcement;
    announcementSection.hidden = !announcement;
  }

  if (statusBanner && statusText) {
    statusBanner.hidden = false;

    if (isStoreOpen) {
      statusText.textContent =
        "♡ YUPISTORE SEDANG BUKA — SELAMAT BERBELANJA! ♡";
      statusBanner.classList.remove("is-closed");
    } else {
      statusText.textContent =
        "♡ YUPISTORE SEDANG TUTUP — PEMESANAN BELUM TERSEDIA ♡";
      statusBanner.classList.add("is-closed");
    }
  }

  renderFeaturedProducts();
  renderProducts();
  updateCheckoutButton();
}

// =====================================
// JALANKAN WEBSITE
// =====================================

async function startYupiStore() {
  renderCart();

  await Promise.all([
    loadCategories(),
    loadProducts(),
    loadStoreSettings()
  ]);
}

startYupiStore();
