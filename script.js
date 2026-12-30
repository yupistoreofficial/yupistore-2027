
// YUPISTORE 2027

const SUPABASE_URL =
  "https://uzwnihsvmyfcymcjdbtd.supabase.co";

// Masukkan Publishable Key milikmu di sini.
// Gunakan sb_publishable_, JANGAN gunakan sb_secret_.
const SUPABASE_KEY = 
  "sb_publishable_Xo9eeL2wHIToflULctOOIQ_j7BIfchd";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// FORMAT HARGA
function formatPrice(price) {
  return "Rp " + Number(price || 0).toLocaleString("id-ID");
}

// MEMUAT KATEGORI
async function loadCategories() {
  const container = document.getElementById("categories");
  if (!container) return;

  container.textContent = "Memuat kategori...";

  const { data, error } = await db
    .from("categories")
    .select("name")
    .order("sort_order");

  if (error) {
    container.textContent = "Kategori gagal dimuat.";
    console.error("Category error:", error);
    return;
  }

  container.innerHTML = "";

  data.forEach(category => {
    const item = document.createElement("p");
    item.textContent = category.name;
    container.appendChild(item);
  });
}

// MEMUAT PRODUK
async function loadProducts() {
  const container = document.getElementById("products");
  const message = document.getElementById("product-message");

  if (!container || !message) return;

  message.textContent = "Memuat produk...";
  container.innerHTML = "";

  const { data, error } = await db
    .from("products")
    .select("id, name, description, subcategory, server, price, stock, image_url, is_active, label")
    .eq("is_active", true);

  if (error) {
    message.textContent = "Produk gagal dimuat.";
    console.error("Product error:", error);
    return;
  }

  if (!data || data.length === 0) {
    message.textContent = "Belum ada produk tersedia.";
    return;
  }

  message.textContent = "";

  data.forEach(product => {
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
