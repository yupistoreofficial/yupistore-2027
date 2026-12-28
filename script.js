// YupiStore 2027

const SUPABASE_URL = "URL_PROYEK_KAMU";
const SUPABASE_KEY = "PUBLISHABLE_KEY_KAMU";

// Membuat koneksi Supabase
const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// Mengambil kategori dari database
async function loadCategories() {
  const container = document.getElementById("categories");

  if (!container) return;

  container.textContent = "Memuat kategori...";

  const { data, error } = await db
    .from("categories")
    .select("name")
    .order("sort_order");

  if (error) {
    container.textContent = "Kategori belum dapat dimuat.";
    console.error("Supabase error:", error.message);
    return;
  }

  container.innerHTML = "";

  data.forEach(category => {
    const item = document.createElement("p");
    item.textContent = category.name;
    container.appendChild(item);
  });
}

loadCategories();

console.log("YupiStore siap dijalankan!");


// Mengambil dan menampilkan produk dari Supabase
async function loadProducts() {
  const container = document.getElementById("products");
  const message = document.getElementById("product-message");

  if (!container) return;

  message.textContent = "Memuat produk...";
  container.innerHTML = "";

  const { data, error } = await db
    .from("products")
    .select("name, description, image_url, price, stock, label, is_active")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    message.textContent = "Produk belum dapat dimuat.";
    console.error("Product error:", error.message);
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
      const image = document.createElement("img");
      image.src = product.image_url;
      image.alt = product.name;
      card.appendChild(image);
    }

    const name = document.createElement("h3");
    name.textContent = product.name;
    card.appendChild(name);

    if (product.label) {
      const label = document.createElement("p");
      label.textContent = product.label;
      card.appendChild(label);
    }

    const price = document.createElement("p");
    price.textContent =
      "Rp " + Number(product.price).toLocaleString("id-ID");
    card.appendChild(price);

    const stock = document.createElement("p");
    stock.textContent = "Stok: " + product.stock;
    card.appendChild(stock);

    container.appendChild(card);
  });
}

loadProducts();

