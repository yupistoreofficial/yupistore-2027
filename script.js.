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
