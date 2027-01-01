
/* =====================================
   YUPISTORE 2027 — ADMIN SYSTEM
===================================== */

const SUPABASE_URL =
  "https://uzwnihsvmyfcymcjdbtd.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_X6X68pSHwx4nx6BLyiIjWg_XWSfdqg0";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("admin-login");
const dashboard = document.getElementById("admin-dashboard");
const loginMessage = document.getElementById("login-message");
const footer = document.querySelector("footer");

// =====================================
// KATEGORI
// =====================================

async function loadCategories() {
  const select = document.getElementById("new-category");

  const { data, error } = await db
    .from("categories")
    .select("id, name")
    .order("sort_order", { ascending: true });

  if (error) {
    select.innerHTML =
      '<option value="">Gagal memuat kategori</option>';
    return;
  }

  select.innerHTML =
    '<option value="">Pilih kategori</option>';

  data.forEach(category => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    select.appendChild(option);
  });
}

// =====================================
// DAFTAR PRODUK
// =====================================

async function loadProducts() {
  const list = document.getElementById("product-list");

  list.textContent = "Memuat produk...";

  const { data, error } = await db
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent =
      "Gagal memuat produk: " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    list.textContent = "Belum ada produk.";
    return;
  }

  list.innerHTML = "";

  data.forEach(product => {
    const item = document.createElement("div");

    item.style.padding = "14px";
    item.style.marginBottom = "12px";
    item.style.background = "#F5DCE2";
    item.style.borderRadius = "14px";

    if (product.image_url) {
      const image = document.createElement("img");

      image.src = product.image_url;
      image.alt = product.name;
      image.style.width = "100px";
      image.style.height = "100px";
      image.style.objectFit = "cover";
      image.style.borderRadius = "12px";
      image.style.display = "block";
      image.style.marginBottom = "10px";

      item.appendChild(image);
    }

    const name = document.createElement("strong");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.textContent =
      "Harga: Rp " +
      Number(product.price).toLocaleString("id-ID");

    const stock = document.createElement("p");
    stock.textContent = "Stok: " + product.stock;

    const label = document.createElement("p");
    label.textContent =
      "Label: " + (product.label || "Tanpa Label");

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";

    editButton.onclick = async () => {
      const newName = prompt("Nama produk:", product.name);
      if (newName === null) return;

      const newPrice = prompt("Harga:", product.price);
      if (newPrice === null) return;

      const newStock = prompt("Stok:", product.stock);
      if (newStock === null) return;

      const newLabel = prompt(
        "Label (TERLARIS / FAVORIT / PRODUK BARU):",
        product.label || ""
      );

      if (newLabel === null) return;

      const allowed = [
        "",
        "TERLARIS",
        "FAVORIT",
        "PRODUK BARU"
      ];

      const finalLabel = newLabel.trim().toUpperCase();

      if (
        !newName.trim() ||
        !allowed.includes(finalLabel) ||
        !Number.isFinite(Number(newPrice)) ||
        !Number.isInteger(Number(newStock)) ||
        Number(newPrice) < 0 ||
        Number(newStock) < 0
      ) {
        alert("Data produk tidak valid.");
        return;
      }

      const { error } = await db
        .from("products")
        .update({
          name: newName.trim(),
          price: Number(newPrice),
          stock: Number(newStock),
          label: finalLabel || null
        })
        .eq("id", product.id);

      if (error) {
        alert("Gagal mengedit: " + error.message);
        return;
      }

      alert("Produk berhasil diperbarui!");
      await loadProducts();
    };

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Hapus";

    deleteButton.onclick = async () => {
      if (!confirm("Yakin ingin menghapus produk ini?")) {
        return;
      }

      const { error } = await db
        .from("products")
        .delete()
        .eq("id", product.id);

      if (error) {
        alert("Gagal menghapus: " + error.message);
        return;
      }

      alert("Produk berhasil dihapus!");
      await loadProducts();
    };

    item.append(
      name,
      price,
      stock,
      label,
      editButton,
      deleteButton
    );

    list.appendChild(item);
  });
}

// =====================================
// VERIFIKASI ADMIN
// =====================================

async function verifyAdmin() {
  const { data: { session }, error } =
    await db.auth.getSession();

  if (error || !session) return false;

  const { data, error: adminError } =
    await db.rpc("is_admin");

  if (adminError || data !== true) {
    await db.auth.signOut();
    return false;
  }

  loginSection.hidden = true;
  dashboard.hidden = false;
  footer.hidden = false;

  await loadCategories();
  await loadProducts();

  return true;
}

// =====================================
// LOGIN
// =====================================

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const button = document.getElementById("login-button");

  button.disabled = true;
  loginMessage.textContent = "Sedang login...";

  try {
    const email =
      document.getElementById("admin-email").value.trim();

    const password =
      document.getElementById("admin-password").value;

    const { error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      loginMessage.textContent =
        "Login gagal: " + error.message;
      return;
    }

    const success = await verifyAdmin();

    if (!success) {
      loginMessage.textContent =
        "Akun ini tidak memiliki akses admin.";
    }

  } catch (error) {
    loginMessage.textContent =
      "Kesalahan: " + error.message;
  } finally {
    button.disabled = false;
  }
});

// =====================================
// LOGOUT
// =====================================

document
  .getElementById("logout-button")
  .addEventListener("click", async () => {

    const { error } = await db.auth.signOut();

    if (error) {
      alert("Gagal logout: " + error.message);
      return;
    }

    dashboard.hidden = true;
    footer.hidden = true;
    loginSection.hidden = false;

    loginForm.reset();
    loginMessage.textContent = "Berhasil logout.";
  });

// =====================================
// PERIKSA SESI
// =====================================

async function checkSession() {
  try {
    const success = await verifyAdmin();

    if (!success) {
      loginSection.hidden = false;
      dashboard.hidden = true;
      footer.hidden = true;
    }
  } catch (error) {
    loginMessage.textContent =
      "Gagal memeriksa sesi: " + error.message;
  }
}

checkSession();
