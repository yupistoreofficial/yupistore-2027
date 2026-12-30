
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
