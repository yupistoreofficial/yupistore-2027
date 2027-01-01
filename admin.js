
// ========================================
// YUPISTORE 2027 — ADMIN FINAL
// ========================================

const SUPABASE_URL =
  "https://uzwnihsvmyfcymcjdbtd.supabase.co";

// Masukkan publishable key lama milik YupiStore.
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

const productList = document.getElementById("product-list");
const categorySelect = document.getElementById("new-category");
const addProductForm = document.getElementById("add-product-form");
const addProductMessage = document.getElementById("add-product-message");

let categories = [];
let products = [];

function formatPrice(value) {
  return "Rp " + Number(value || 0).toLocaleString("id-ID");
}

// ========================================
// UPLOAD FOTO
// ========================================

async function uploadProductImage(file) {
  const extension = file.name.split(".").pop().toLowerCase();

  if (!["jpg", "jpeg", "png", "webp", "gif"].includes(extension)) {
    throw new Error("Format foto harus JPG, PNG, WEBP, atau GIF.");
  }

  const fileName =
    Date.now() + "-" +
    Math.random().toString(36).slice(2) +
    "." + extension;

  const { error } = await db.storage
    .from("product-images")
    .upload(fileName, file);

  if (error) throw error;

  const { data } = db.storage
    .from("product-images")
    .getPublicUrl(fileName);

  return data.publicUrl;
}

// ========================================
// KATEGORI
// ========================================

async function loadCategories() {
  const { data, error } = await db
    .from("categories")
    .select("id, name")
    .order("sort_order", { ascending: true });

  if (error) {
    categorySelect.innerHTML =
      '<option value="">Gagal memuat kategori</option>';
    console.error(error);
    return;
  }

  categories = data || [];

  categorySelect.innerHTML =
    '<option value="">Pilih kategori</option>';

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    categorySelect.appendChild(option);
  });
}

// ========================================
// DAFTAR PRODUK
// ========================================

async function loadProducts() {
  productList.textContent = "Memuat produk...";

  const { data, error } = await db
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    productList.textContent =
      "Gagal memuat produk: " + error.message;
    return;
  }

  products = data || [];
  renderProducts();
}

function renderProducts() {
  productList.innerHTML = "";

  if (!products.length) {
    productList.textContent = "Belum ada produk.";
    return;
  }

  products.forEach(product => {
    const card = document.createElement("div");
    card.className = "admin-product-card";

    if (product.image_url) {
      const image = document.createElement("img");
      image.src = product.image_url;
      image.alt = product.name;
      image.style.width = "100px";
      image.style.height = "100px";
      image.style.objectFit = "cover";
      card.appendChild(image);
    }

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = formatPrice(product.price);

    const stock = document.createElement("p");
    stock.textContent = "Stok: " + product.stock;

    const label = document.createElement("p");
    label.textContent = product.label || "Tanpa label";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.onclick = () => editProduct(product);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Hapus";
    deleteButton.onclick = () => deleteProduct(product);

    card.append(name, price, stock, label, editButton, deleteButton);
    productList.appendChild(card);
  });
}

// ========================================
// TAMBAH PRODUK
// ========================================

addProductForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const button = document.getElementById("save-product-button");
  button.disabled = true;
  button.textContent = "Menyimpan...";
  addProductMessage.textContent = "";

  try {
    const name = document.getElementById("new-name").value.trim();
    const categoryId = categorySelect.value;
    const description =
      document.getElementById("new-description").value.trim();
    const imageFile =
      document.getElementById("new-image").files[0];
    const server =
      document.getElementById("new-server").value.trim();
    const price = Number(document.getElementById("new-price").value);
    const stock = Number(document.getElementById("new-stock").value);
    const label = document.getElementById("new-label").value;

    if (!name || !categoryId) {
      throw new Error("Nama dan kategori wajib diisi.");
    }

    let imageUrl = null;

    if (imageFile) {
      imageUrl = await uploadProductImage(imageFile);
    }

    const { error } = await db.from("products").insert({
      name,
      category_id: categoryId,
      description,
      image_url: imageUrl,
      server,
      price,
      stock,
      label,
      is_active: true
    });

    if (error) throw error;

    addProductMessage.textContent =
      "Produk berhasil ditambahkan! ♡";

    addProductForm.reset();
    await loadProducts();

  } catch (error) {
    addProductMessage.textContent =
      "Gagal menyimpan: " + error.message;

  } finally {
    button.disabled = false;
    button.textContent = "Simpan Produk ♡";
  }
});

// ========================================
// EDIT PRODUK LENGKAP
// ========================================

async function editProduct(product) {
  const name = prompt("Nama produk:", product.name);
  if (name === null) return;

  const categoryNames = categories.map(
    category => category.id + " = " + category.name
  ).join("\n");

  const categoryId = prompt(
    "Masukkan ID kategori.\n" + categoryNames,
    product.category_id || ""
  );

  if (categoryId === null) return;

  const selectedCategory = categories.find(
    category => String(category.id) === categoryId.trim()
  );

  if (!selectedCategory) {
    alert("ID kategori tidak ditemukan.");
    return;
  }

  const description = prompt(
    "Deskripsi produk:",
    product.description || ""
  );
  if (description === null) return;

  const server = prompt(
    "Server:",
    product.server || ""
  );
  if (server === null) return;

  const price = prompt("Harga:", product.price);
  if (price === null) return;

  const stock = prompt("Stok:", product.stock);
  if (stock === null) return;

  const label = prompt(
    "Label produk:",
    product.label || ""
  );
  if (label === null) return;

  if (
    name.trim() === "" ||
    !Number.isFinite(Number(price)) ||
    !Number.isFinite(Number(stock)) ||
    Number(price) < 0 ||
    Number(stock) < 0
  ) {
    alert("Periksa kembali nama, harga, dan stok.");
    return;
  }

  let imageUrl = product.image_url || null;

  const chooseImage = confirm(
    "Apakah ingin mengganti foto produk?"
  );

  if (chooseImage) {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";

    const file = await new Promise(resolve => {
      fileInput.onchange = () => resolve(
        fileInput.files[0] || null
      );
      fileInput.click();
    });

    if (file) {
      try {
        imageUrl = await uploadProductImage(file);
      } catch (error) {
        alert("Upload foto gagal: " + error.message);
        return;
      }
    }
  }

  const { error } = await db
    .from("products")
    .update({
      name: name.trim(),
      category_id: selectedCategory.id,
      description: description.trim(),
      server: server.trim(),
      price: Number(price),
      stock: Number(stock),
      label: label.trim(),
      image_url: imageUrl
    })
    .eq("id", product.id);

  if (error) {
    alert("Gagal mengedit produk: " + error.message);
    return;
  }

  alert("Produk berhasil diperbarui! ♡");
  await loadProducts();
}

// ========================================
// HAPUS PRODUK
// ========================================

async function deleteProduct(product) {
  if (!confirm('Hapus produk "' + product.name + '"?')) {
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
}

// ========================================
// VERIFIKASI ADMIN
// ========================================

async function verifyAdmin() {
  const { data: { session } } = await db.auth.getSession();

  if (!session) return false;

  const { data, error } = await db.rpc("is_admin");

  if (error || data !== true) {
    await db.auth.signOut();
    return false;
  }

  loginSection.hidden = true;
  dashboard.hidden = false;

  await loadCategories();
  await loadProducts();

  return true;
}

// ========================================
// LOGIN
// ========================================

loginForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const button = document.getElementById("login-button");
  button.disabled = true;
  loginMessage.textContent = "Sedang login...";

  try {
    const email =
      document.getElementById("admin-email").value;
    const password =
      document.getElementById("admin-password").value;

    const { error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    const success = await verifyAdmin();

    if (!success) {
      loginMessage.textContent =
        "Akun ini tidak memiliki akses admin.";
    }

  } catch (error) {
    loginMessage.textContent =
      "Login gagal: " + error.message;

  } finally {
    button.disabled = false;
  }
});

// ========================================
// LOGOUT
// ========================================

document.getElementById("logout-button")
  .addEventListener("click", async function() {
    const { error } = await db.auth.signOut();

    if (error) {
      alert("Gagal logout: " + error.message);
      return;
    }

    dashboard.hidden = true;
    loginSection.hidden = false;
    loginForm.reset();
    loginMessage.textContent = "Berhasil logout.";
  });

// ========================================
// CEK SESSION
// ========================================

async function checkSession() {
  const { data: { session } } = await db.auth.getSession();

  if (session) {
    const success = await verifyAdmin();

    if (!success) {
      loginMessage.textContent =
        "Silakan login menggunakan akun admin.";
    }
  }
}

checkSession();
