
// ========================================
// YUPISTORE 2027 — ADMIN PREMIUM CLEAN
// ========================================

// SUPABASE
const SUPABASE_URL =
  "https://uzwnihsvmyfcymcjdbtd.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_X6X68pSHwx4nx6BLyiIjWg_XWSfdqg0";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ========================================
// ELEMENT HTML
// ========================================

const loginForm = document.getElementById("login-form");
const loginSection = document.getElementById("admin-login");
const dashboard = document.getElementById("admin-dashboard");
const loginMessage = document.getElementById("login-message");

const productList = document.getElementById("product-list");
const categorySelect = document.getElementById("new-category");
const addProductForm = document.getElementById("add-product-form");
const addProductMessage = document.getElementById("add-product-message");

const PRODUCT_LABELS = [
  "TERLARIS",
  "FAVORIT",
  "PRODUK BARU",
  "PROMO",
  "STOK TERBATAS",
  "REKOMENDASI"
];

const ORDER_STATUSES = [
  "Menunggu Pembayaran",
  "Diproses",
  "Selesai",
  "Dibatalkan"
];

let categories = [];
let products = [];

// ========================================
// FORMAT HARGA
// ========================================

function formatPrice(value) {
  return "Rp " + Number(value || 0).toLocaleString("id-ID");
}

// ========================================
// REKAP PEMBELIAN YUPISTORE
// ========================================

async function loadPurchaseReport() {
  const list = document.getElementById("purchase-report-list");
  if (!list) return;

  list.textContent = "Memuat rekap pembelian...";

  try {
    const { data: orders, error } = await db
      .from("orders")
      .select("id, order_number, customer_name, total, status, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const selectedPeriod =
      document.getElementById("report-period")?.value || "week";

    const now = new Date();
    let startDate = new Date(now);

    if (selectedPeriod === "week") {
      startDate.setDate(now.getDate() - 7);
    } else if (selectedPeriod === "month") {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (selectedPeriod === "year") {
      startDate = new Date(now.getFullYear(), 0, 1);
    }

    const allOrders = (orders || []).filter(order => {
      const date = new Date(order.created_at);
      return date >= startDate && date <= now;
    });

    const completed = allOrders.filter(order => {
      const status = String(order.status || "")
        .trim()
        .toLowerCase()
        .replace(/[\s_-]+/g, "");

      return [
        "selesai",
        "completed",
        "complete",
        "done",
        "success",
        "berhasil"
      ].includes(status);
    });

    const income = completed.reduce((sum, order) => {
      const amount = Number(
        String(order.total || 0).replace(/[^\d-]/g, "")
      );
      return sum + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    let soldProducts = 0;

    if (completed.length > 0) {
      const ids = completed.map(order => order.id);

      const { data: items, error: itemError } = await db
        .from("order_items")
        .select("quantity")
        .in("order_id", ids);

      if (itemError) throw itemError;

      soldProducts = (items || []).reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      );
    }

    document.getElementById("report-total-orders").textContent =
      allOrders.length;

    document.getElementById("report-total-income").textContent =
      formatPrice(income);

    document.getElementById("report-total-products").textContent =
      soldProducts;

    document.getElementById("report-completed-orders").textContent =
      completed.length;

    list.innerHTML = "";

    if (allOrders.length === 0) {
      list.textContent = "Belum ada pembelian ♡";
      return;
    }

    allOrders.forEach(order => {
      const card = document.createElement("div");
      card.className = "admin-product-card admin-order-card";

      const title = document.createElement("h3");
      title.textContent = "Pesanan #" + order.order_number;

      const customer = document.createElement("p");
      customer.textContent =
        "Nickname Game: " + (order.customer_name || "-");

      const total = document.createElement("p");
      total.textContent = "Total: " + formatPrice(order.total);

      const date = document.createElement("p");
      date.textContent =
        "Tanggal: " +
        new Date(order.created_at).toLocaleString("id-ID");

      const status = document.createElement("p");
      status.textContent = "Status: " + (order.status || "-");

      card.append(title, customer, total, date, status);
      list.appendChild(card);
    });

  } catch (error) {
    list.textContent = "Gagal memuat rekap: " + error.message;
    console.error("Rekap pembelian:", error);
  }
}
      
// Tombol muat ulang
const refreshReportButton =
  document.getElementById("refresh-report");

document
  .getElementById("report-period")
  ?.addEventListener("change", loadPurchaseReport);

if (refreshReportButton) {
  refreshReportButton.onclick = async function () {
    this.disabled = true;
    this.textContent = "Memuat...";

    await loadPurchaseReport();

    this.disabled = false;
    this.textContent = "Muat Ulang Rekap";
  };
}

// YUPISTORE ADMIN — MENU WINDOW SYSTEM

document.addEventListener("click", function(event) {
  const menuButton = event.target.closest("[data-window]");
  const closeButton = event.target.closest(".window-close");

  if (closeButton) {
    const section = closeButton.closest("section");
    if (section) section.classList.remove("window-open");
    return;
  }

  if (!menuButton) return;

  const windowId = menuButton.dataset.window;
  const section = document.getElementById(windowId);

  if (!section) return;

  section.classList.add("window-open");

  if (!section.querySelector(".window-close")) {
    const close = document.createElement("button");
    close.type = "button";
    close.className = "window-close";
    close.textContent = "× Tutup";
    section.querySelector("h2")?.after(close);
  }

  if (windowId === "purchase-report") {
    loadPurchaseReport();
  }

  section.scrollIntoView({ behavior: "smooth" });
});

// ========================================
// RIWAYAT AKTIVITAS ADMIN
// ========================================

async function logAdminActivity(activity, description) {
  try {
    const {
      data: { user },
      error: userError
    } = await db.auth.getUser();

    if (userError) throw userError;
    if (!user) return;

    const { error } = await db
      .from("admin_activity_logs")
      .insert({
        admin_id: user.id,
        activity,
        description
      });

    if (error) throw error;

  } catch (error) {
    console.error("Gagal mencatat aktivitas:", error);
  }
}

async function loadActivity() {
  const list = document.getElementById("activity-list");
  if (!list) return;

  list.textContent = "Memuat riwayat...";

  const { data, error } = await db
    .from("admin_activity_logs")
    .select("activity, description, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    list.textContent = "Gagal memuat riwayat: " + error.message;
    return;
  }

  list.innerHTML = "";

  if (!data || data.length === 0) {
    list.textContent = "Belum ada aktivitas.";
    return;
  }

  data.forEach(item => {
    const card = document.createElement("div");
    card.className = "admin-product-card";

    const title = document.createElement("h3");
    title.textContent = item.activity;

    const description = document.createElement("p");
    description.textContent = item.description || "";

    const date = document.createElement("small");
    date.textContent =
      new Date(item.created_at).toLocaleString("id-ID");

    card.append(title, description, date);
    list.appendChild(card);
  });
}

// ========================================
// UPLOAD FOTO PRODUK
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
// LOAD KATEGORI
// ========================================

async function loadCategories() {
  const { data, error } = await db
    .from("categories")
    .select("id, name")
    .order("sort_order", { ascending: true });

  if (error) {
    categorySelect.innerHTML =
      '<option value="">Gagal memuat kategori</option>';
    throw error;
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
// LOAD PRODUK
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

// ========================================
// TAMPILKAN PRODUK
// ========================================

function renderProducts() {
  productList.innerHTML = "";

  if (!products.length) {
    productList.textContent = "Belum ada produk.";
    return;
  }

  products.forEach(product => {
    const card = document.createElement("div");
    card.className = "admin-product-card product-card-premium";

    // FOTO PRODUK
    const imageWrap = document.createElement("div");
    imageWrap.className = "product-card-image";

    if (product.image_url) {
      const image = document.createElement("img");
      image.src = product.image_url;
      image.alt = product.name;
      image.loading = "lazy";
      imageWrap.appendChild(image);
    } else {
      imageWrap.textContent = "♡";
      imageWrap.classList.add("no-product-image");
    }

    // INFORMASI PRODUK
    const info = document.createElement("div");
    info.className = "product-card-info";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("div");
    price.className = "product-card-price";
    price.textContent = formatPrice(product.price);

    const meta = document.createElement("div");
    meta.className = "product-card-meta";

    const stock = document.createElement("span");
    stock.className = "product-stock-badge";
    stock.textContent = "Stok: " + product.stock;

    const label = document.createElement("span");
    label.className = "product-label-badge";
    label.textContent = product.label || "Tanpa Label";

    meta.append(stock, label);
    info.append(name, price, meta);

    // TOMBOL AKSI
    const actions = document.createElement("div");
    actions.className = "product-card-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "product-edit-button";
    editButton.textContent = "Edit";
    editButton.onclick = () => editProduct(product);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "product-delete-button";
    deleteButton.textContent = "Hapus";
    deleteButton.onclick = () => deleteProduct(product);

    actions.append(editButton, deleteButton);

    card.append(imageWrap, info, actions);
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
    const name =
      document.getElementById("new-name").value.trim();

    const categoryId = categorySelect.value;

    const description =
      document.getElementById("new-description").value.trim();

    const imageFile =
      document.getElementById("new-image").files[0];

    const server =
      document.getElementById("new-server").value.trim();

    const price =
      Number(document.getElementById("new-price").value);

    const stock =
      Number(document.getElementById("new-stock").value);

    const label =
      document.getElementById("new-label").value;

    if (!name || !categoryId) {
      throw new Error("Nama dan kategori wajib diisi.");
    }

    if (!Number.isSafeInteger(price) || price < 0) {
      throw new Error("Harga harus berupa bilangan bulat minimal 0.");
    }

    if (!Number.isSafeInteger(stock) || stock < 0) {
      throw new Error("Stok harus berupa bilangan bulat minimal 0.");
    }

    if (label && !PRODUCT_LABELS.includes(label)) {
      throw new Error("Pilihan label tidak valid.");
    }

    let imageUrl = null;

    if (imageFile) {
      imageUrl = await uploadProductImage(imageFile);
    }

    const { error } = await db
      .from("products")
      .insert({
        name,
        category_id: categoryId,
        description,
        image_url: imageUrl,
        server,
        price,
        stock,
        label: label || null,
        is_active: true
      });

    if (error) throw error;

    await logAdminActivity(
      "Tambah Produk",
      "Produk baru berhasil ditambahkan"
    );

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
// EDIT PRODUK
// ========================================

async function editProduct(product) {
  const { data: categoryData, error: categoryError } = await db
    .from("categories")
    .select("id, name")
    .order("sort_order", { ascending: true });

  if (categoryError) {
    alert("Gagal memuat kategori: " + categoryError.message);
    return;
  }

  const overlay = document.createElement("div");

  overlay.className = "edit-product-overlay";

  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(50,35,35,.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 9999;
  `;

  const panel = document.createElement("form");

  panel.className = "edit-product-form";

  panel.style.cssText = `
    background: #FFF8ED;
    width: 100%;
    max-width: 430px;
    max-height: 90vh;
    overflow-y: auto;
    padding: 22px;
    border-radius: 20px;
    color: #79523D;
    box-sizing: border-box;
  `;

  panel.innerHTML = `
    <h2>Edit Produk ♡</h2>

    <label>Nama Produk</label>
    <input name="name" required>

    <label>Kategori</label>
    <select name="category_id" required></select>

    <label>Deskripsi</label>
    <input name="description">

    <label>Server</label>
    <input name="server">

    <label>Harga</label>
    <input name="price" type="number" min="0" required>

    <label>Stok</label>
    <input name="stock" type="number" min="0" required>

    <label>Label Produk</label>
    <select name="label">
      <option value="">Tanpa Label</option>
      <option value="TERLARIS">TERLARIS</option>
      <option value="FAVORIT">FAVORIT</option>
      <option value="PRODUK BARU">PRODUK BARU</option>
      <option value="PROMO">PROMO</option>
      <option value="STOK TERBATAS">STOK TERBATAS</option>
      <option value="REKOMENDASI">REKOMENDASI</option>
    </select>

    <label>Foto Produk</label>
    <input
      name="image"
      type="file"
      accept="image/jpeg,image/png,image/webp,image/gif"
    >

    <p id="edit-image-status">
      Foto lama tetap digunakan jika tidak memilih foto baru.
    </p>

    <div style="display:flex;gap:10px;margin-top:18px">
      <button type="submit" id="edit-save-button">
        Simpan Perubahan ♡
      </button>
      <button type="button" id="edit-cancel-button">
        Batal
      </button>
    </div>
  `;

  panel.querySelectorAll("input, select").forEach(el => {
    el.style.cssText = `
      display: block;
      width: 100%;
      box-sizing: border-box;
      padding: 11px;
      margin: 6px 0 13px;
      border: 1px solid #EAD5D9;
      border-radius: 10px;
      background: white;
    `;
  });

  const editCategorySelect = panel.elements.category_id;

  categoryData.forEach(category => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    editCategorySelect.appendChild(option);
  });

  panel.elements.name.value = product.name || "";
  editCategorySelect.value = String(product.category_id);
  panel.elements.description.value = product.description || "";
  panel.elements.server.value = product.server || "";
  panel.elements.price.value = product.price ?? 0;
  panel.elements.stock.value = product.stock ?? 0;
  panel.elements.label.value = product.label || "";

  overlay.appendChild(panel);
  document.body.appendChild(overlay);

  const imageInput = panel.elements.image;
  const imageStatus = panel.querySelector("#edit-image-status");
  const saveButton = panel.querySelector("#edit-save-button");

  imageInput.onchange = () => {
    imageStatus.textContent = imageInput.files[0]
      ? "Foto baru dipilih: " + imageInput.files[0].name
      : "Foto lama tetap digunakan.";
  };

  panel.querySelector("#edit-cancel-button").onclick = () => {
    overlay.remove();
  };

  panel.onsubmit = async event => {
    event.preventDefault();

    saveButton.disabled = true;
    saveButton.textContent = "Menyimpan...";

    try {
      const price = Number(panel.elements.price.value);
      const stock = Number(panel.elements.stock.value);

      if (!Number.isSafeInteger(price) || price < 0) {
        throw new Error("Harga tidak valid.");
      }

      if (!Number.isSafeInteger(stock) || stock < 0) {
        throw new Error("Stok tidak valid.");
      }

      const imageFile = imageInput.files[0];
      let imageUrl = product.image_url || null;

      if (imageFile) {
        imageUrl = await uploadProductImage(imageFile);
      }

      const selectedLabel = panel.elements.label.value;

      if (selectedLabel && !PRODUCT_LABELS.includes(selectedLabel)) {
        throw new Error("Pilihan label tidak valid.");
      }

      const updates = {
        name: panel.elements.name.value.trim(),
        category_id: panel.elements.category_id.value,
        description: panel.elements.description.value.trim(),
        server: panel.elements.server.value.trim(),
        price,
        stock,
        label: selectedLabel || null,
        image_url: imageUrl
      };

      const { data, error } = await db
        .from("products")
        .update(updates)
        .eq("id", product.id)
        .select("id");

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error("Produk tidak diperbarui. Periksa izin UPDATE admin.");
      }

      overlay.remove();
      await loadProducts();

      await logAdminActivity(
        "Edit Produk",
        "Produk berhasil diperbarui"
      );

      alert("Produk berhasil diperbarui! ♡");

    } catch (error) {
      alert("Gagal menyimpan produk: " + error.message);
      saveButton.disabled = false;
      saveButton.textContent = "Simpan Perubahan ♡";
    }
  };
}

// ========================================
// HAPUS PRODUK
// ========================================

async function deleteProduct(product) {
  if (!confirm('Hapus produk "' + product.name + '"?')) return;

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
// LOAD PESANAN
// ========================================

async function loadOrders() {
  const orderList = document.getElementById("order-list");

  if (!orderList) return;

  orderList.textContent = "Memuat pesanan...";

  const { data, error } = await db
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    orderList.textContent =
      "Gagal memuat pesanan: " + error.message;
    return;
  }

  orderList.innerHTML = "";

  if (!data || data.length === 0) {
    orderList.textContent = "Belum ada pesanan masuk ♡";
    return;
  }

  data.forEach(order => {
    const card = document.createElement("div");
    card.className = "admin-product-card admin-order-card";

    const title = document.createElement("h3");
    title.textContent = "Pesanan #" + order.order_number;

    const customer = document.createElement("p");
    customer.textContent =
      "Nickname Game: " + order.customer_name;

    const email = document.createElement("p");
    email.textContent =
      "Email: " + (order.customer_email || "-");

    const tag = document.createElement("p");
    tag.textContent =
      "Tagar: " + (order.customer_tag || "-");

    const total = document.createElement("p");
    total.textContent = "Total: " + formatPrice(order.total);

    const date = document.createElement("p");
    date.textContent =
      "Tanggal: " +
      new Date(order.created_at).toLocaleString("id-ID");

    const statusLabel = document.createElement("label");
    statusLabel.textContent = "Status Pesanan";

    const statusSelect = document.createElement("select");

    const currentStatus =
      order.status || "Menunggu Pembayaran";

    const statuses = [...ORDER_STATUSES];

    if (!statuses.includes(currentStatus)) {
      statuses.unshift(currentStatus);
    }

    statuses.forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      statusSelect.appendChild(option);
    });

    statusSelect.value = currentStatus;

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Simpan Status ♡";

    saveButton.onclick = async () => {
      saveButton.disabled = true;
      saveButton.textContent = "Menyimpan...";

      try {
        const { data: updated, error: updateError } = await db
          .from("orders")
          .update({ status: statusSelect.value })
          .eq("id", order.id)
          .select("id, status")
          .single();
        
        if (updateError) throw updateError;
        
        if (!updated || updated.status !== statusSelect.value) {
          throw new Error(
            "Status database tidak sesuai. Terbaca: " +
            (updated?.status || "tidak ditemukan")
          );
        }

        await logAdminActivity(
          "Perubahan Status Pesanan",
          "Pesanan #" + order.id +
          " diubah menjadi " + statusSelect.value
        );
        
        order.status = statusSelect.value;
        
        await loadPurchaseReport();
        
        alert("Status berhasil diperbarui! ♡");

      } catch (error) {
        alert("Gagal mengubah status: " + error.message);

      } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Simpan Status ♡";
      }
    };

    const detailButton = document.createElement("button");
    detailButton.type = "button";
    detailButton.textContent = "Lihat Detail Produk ♡";

    const detailContainer = document.createElement("div");
    detailContainer.hidden = true;

    detailButton.onclick = async () => {
      if (!detailContainer.hidden) {
        detailContainer.hidden = true;
        detailButton.textContent = "Lihat Detail Produk ♡";
        return;
      }

      detailContainer.textContent = "Memuat detail produk...";

      const { data: items, error: itemError } = await db
        .from("order_items")
        .select("product_name, quantity, unit_price, subtotal")
        .eq("order_id", order.id);

      if (itemError) {
        detailContainer.textContent =
          "Gagal memuat detail: " + itemError.message;
        return;
      }

      detailContainer.innerHTML = "";

      if (!items || items.length === 0) {
        detailContainer.textContent = "Tidak ada detail produk.";
        return;
      }

      items.forEach(item => {
        const itemRow = document.createElement("p");

        itemRow.textContent =
          item.product_name +
          " × " + item.quantity +
          " | Harga: " + formatPrice(item.unit_price) +
          " | Subtotal: " + formatPrice(item.subtotal);

        detailContainer.appendChild(itemRow);
      });

      detailButton.textContent = "Tutup Detail Produk";
      detailContainer.hidden = false;
    };

    card.append(
      title,
      customer,
      email,
      tag,
      total,
      date,
      statusLabel,
      statusSelect,
      saveButton,
      detailButton,
      detailContainer
    );

    orderList.appendChild(card);
  });
}

// ========================================
// REKAP PEMBELIAN YUPISTORE
// ========================================

async function loadPurchaseReport() {
  const list = document.getElementById("purchase-report-list");

  if (!list) return;

  list.textContent = "Memuat rekap pembelian...";

  const totalOrders = document.getElementById("report-total-orders");
  const totalIncome = document.getElementById("report-total-income");
  const totalProducts = document.getElementById("report-total-products");
  const completedOrders = document.getElementById("report-completed-orders");

  try {
    const { data: orders, error } = await db
      .from("orders")
      .select("id, order_number, customer_name, total, status, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const allOrders = orders || [];

    const completed = allOrders.filter(
      order => order.status === "Selesai"
    );

    const income = completed.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    let soldProducts = 0;

    if (completed.length > 0) {
      const completedIds = completed.map(order => order.id);

      const { data: items, error: itemError } = await db
        .from("order_items")
        .select("quantity")
        .in("order_id", completedIds);

      if (itemError) throw itemError;

      soldProducts = (items || []).reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      );
    }

    totalOrders.textContent = allOrders.length;
    totalIncome.textContent = formatPrice(income);
    totalProducts.textContent = soldProducts;
    completedOrders.textContent = completed.length;

    list.innerHTML = "";

    if (allOrders.length === 0) {
      list.textContent = "Belum ada pembelian ♡";
      return;
    }

    allOrders.forEach(order => {
      const card = document.createElement("div");
      card.className = "admin-product-card admin-order-card";

      const title = document.createElement("h3");
      title.textContent = "Pesanan #" + order.order_number;

      const customer = document.createElement("p");
      customer.textContent =
        "Nickname Game: " + (order.customer_name || "-");

      const total = document.createElement("p");
      total.textContent = "Total: " + formatPrice(order.total);

      const date = document.createElement("p");
      date.textContent =
        "Tanggal: " +
        new Date(order.created_at).toLocaleString("id-ID");

      const status = document.createElement("p");
      status.textContent =
        "Status: " + (order.status || "Menunggu Pembayaran");

      card.append(title, customer, total, date, status);
      list.appendChild(card);
    });

  } catch (error) {
    list.textContent =
      "Gagal memuat rekap: " + error.message;

    console.error("Rekap pembelian:", error);
  }
}

// ========================================
// LOAD STOK
// ========================================

async function loadStock() {
  const stockList = document.getElementById("stock-list");

  if (!stockList) return;

  stockList.textContent = "Memuat data stok...";

  const { data, error } = await db
    .from("products")
    .select("id, name, stock")
    .order("name", { ascending: true });

  if (error) {
    stockList.textContent =
      "Gagal memuat stok: " + error.message;
    return;
  }

  stockList.innerHTML = "";

  if (!data || data.length === 0) {
    stockList.textContent = "Belum ada produk.";
    return;
  }

  data.forEach(product => {
    const card = document.createElement("div");
    card.className = "admin-product-card";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const currentStock = document.createElement("p");
    currentStock.textContent = "Stok saat ini: " + product.stock;

    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.step = "1";
    input.value = product.stock;
    input.setAttribute("aria-label", "Stok baru " + product.name);

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Simpan Stok ♡";

    saveButton.onclick = async () => {
      const newStock = Number(input.value);

      if (
        input.value.trim() === "" ||
        !Number.isSafeInteger(newStock) ||
        newStock < 0
      ) {
        alert("Masukkan jumlah stok berupa bilangan bulat minimal 0.");
        return;
      }

      saveButton.disabled = true;
      saveButton.textContent = "Menyimpan...";

      try {
        const { data: updated, error: updateError } = await db
          .from("products")
          .update({ stock: newStock })
          .eq("id", product.id)
          .select("id");

        if (updateError) throw updateError;

        if (!updated || updated.length === 0) {
          throw new Error("Periksa izin UPDATE produk.");
        }

        product.stock = newStock;
        
        await logAdminActivity(
          "Perubahan Stok",
          "Stok " + product.name + " diperbarui menjadi " + newStock
        );
        
        currentStock.textContent = "Stok saat ini: " + newStock;
        alert("Stok berhasil diperbarui! ♡");

      } catch (error) {
        alert("Gagal memperbarui stok: " + error.message);

      } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Simpan Stok ♡";
      }
    };

    card.append(name, currentStock, input, saveButton);
    stockList.appendChild(card);
  });
}

// ========================================
// PENGATURAN TOKO
// ========================================

async function loadStoreSettings() {
  const message = document.getElementById("store-settings-message");

  const { data, error } = await db
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.error("Gagal memuat pengaturan:", error);
    if (message) {
      message.textContent =
        "Gagal memuat pengaturan: " + error.message;
    }
    return;
  }

  if (!data) {
    if (message) {
      message.textContent = "Data pengaturan toko belum ditemukan.";
    }
    return;
  }

  document.getElementById("store-name").value =
    data.store_name || "YupiStore";

  document.getElementById("store-status").value =
    String(data.is_open);

   document.getElementById("store-announcement").value =
    data.announcement || "";
}

// ========================================
// SIMPAN PENGATURAN TOKO
// ========================================

async function saveStoreSettings() {
  const button = document.getElementById("save-store-settings");
  const message = document.getElementById("store-settings-message");

  const storeName =
    document.getElementById("store-name").value.trim();

  const isOpen =
    document.getElementById("store-status").value === "true";

  const announcement =
    document.getElementById("store-announcement").value.trim();

  if (!storeName) {
    message.textContent = "Nama toko wajib diisi.";
    return;
  }

  button.disabled = true;
  message.textContent = "Menyimpan pengaturan...";

  try {
    const { data, error } = await db
      .from("store_settings")
      .update({
        store_name: storeName,
        is_open: isOpen,
        announcement,
        updated_at: new Date().toISOString()
      })
      .eq("id", 1)
      .select("id");

    if (error) throw error;

    if (!data || data.length === 0) {
      throw new Error(
        "Data toko tidak ditemukan atau akses UPDATE ditolak."
      );
    }

    message.textContent =
      "Pengaturan toko berhasil disimpan ♡";

  } catch (error) {
    console.error("Gagal menyimpan pengaturan:", error);
    message.textContent =
      "Gagal menyimpan: " + error.message;

  } finally {
    button.disabled = false;
  }
}

// ========================================
// MUAT SEMUA DATA ADMIN
// ========================================

async function loadAdminData() {
  await loadCategories();
  await loadProducts();
  await loadOrders();
  await loadStock();
  await loadStoreSettings();
  await loadPurchaseReport();
  await startOrderNotifications();
}

// ========================================
// VERIFIKASI ADMIN
// ========================================

async function verifyAdmin() {
  const {
    data: { session },
    error: sessionError
  } = await db.auth.getSession();

  if (sessionError) throw sessionError;
  if (!session) return false;

  const { data, error } = await db.rpc("is_admin");

  if (error) throw error;

  if (data !== true) {
    await db.auth.signOut();
    return false;
  }

  loginSection.hidden = true;
  dashboard.hidden = false;
  loginMessage.textContent = "";

  loadAdminData().catch(error => {
    console.error("Gagal memuat dashboard:", error);
  });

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
      document.getElementById("admin-email").value.trim();

    const password =
      document.getElementById("admin-password").value;

    const { error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    loginMessage.textContent = "Memeriksa akses admin...";

    const success = await verifyAdmin();

      if (!success) {
      throw new Error("Akun ini tidak memiliki akses admin.");

            }

    loginMessage.textContent = "";

  } catch (error) {
    dashboard.hidden = true;
    loginSection.hidden = false;

    loginMessage.textContent =
      "Login gagal: " + error.message;

    console.error("Login admin:", error);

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

    stopOrderNotifications();
    dashboard.hidden = true;
    loginSection.hidden = false;
    loginForm.reset();

    loginMessage.textContent = "Berhasil logout.";
  });

// ========================================
// TOMBOL MUAT ULANG STOK
// ========================================

const refreshStockButton =
  document.getElementById("refresh-stock");

if (refreshStockButton) {
  refreshStockButton.addEventListener("click", loadStock);
}

// ========================================
// TOMBOL SIMPAN PENGATURAN
// ========================================

const saveStoreSettingsButton =
  document.getElementById("save-store-settings");

if (saveStoreSettingsButton) {
  saveStoreSettingsButton.addEventListener(
    "click",
    saveStoreSettings
  );
}

// ========================================
// NOTIFIKASI PESANAN BARU
// ========================================

let knownOrderIds = new Set();
let orderNotificationInitialized = false;
let newOrderCount = 0;
let orderNotificationTimer = null;

function setupOrderNotificationUI() {
  let panel = document.getElementById("order-notification-panel");
  if (panel) return panel;

  panel = document.createElement("div");
  panel.id = "order-notification-panel";
  panel.style.cssText = `
    margin: 12px 0;
    padding: 14px;
    border: 1px solid #EAD5D9;
    border-radius: 14px;
    background: #FFF8ED;
    color: #79523D;
  `;

  const message = document.createElement("p");
  message.id = "order-notification-message";
  message.textContent = "Notifikasi pesanan aktif. Memeriksa pesanan baru setiap 20 detik.";
  message.style.margin = "0 0 10px";

  const buttonRow = document.createElement("div");
  buttonRow.style.cssText = "display:flex;gap:8px;flex-wrap:wrap";

  const seenButton = document.createElement("button");
  seenButton.type = "button";
  seenButton.textContent = "Tandai sudah dilihat";
  seenButton.onclick = () => {
    newOrderCount = 0;
    updateOrderNotificationMessage();
  };

  const permissionButton = document.createElement("button");
  permissionButton.type = "button";
  permissionButton.textContent = "Aktifkan notifikasi browser";
  permissionButton.onclick = async () => {
    if (!("Notification" in window)) {
      message.textContent = "Browser ini tidak mendukung notifikasi.";
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      message.textContent = permission === "granted"
        ? "Notifikasi browser berhasil diaktifkan. ♡"
        : "Izin notifikasi belum diberikan.";
    } catch (error) {
      message.textContent = "Tidak dapat mengaktifkan notifikasi browser.";
    }
  };

  buttonRow.append(seenButton, permissionButton);
  panel.append(message, buttonRow);

  const orderList = document.getElementById("order-list");
  if (orderList && orderList.parentNode) {
    orderList.parentNode.insertBefore(panel, orderList);
  } else {
    dashboard.appendChild(panel);
  }

  return panel;
}

function updateOrderNotificationMessage() {
  const message = document.getElementById("order-notification-message");
  if (!message) return;

  message.textContent = newOrderCount > 0
    ? `Ada ${newOrderCount} pesanan baru yang masuk sejak notifikasi aktif. ♡`
    : "Tidak ada pesanan baru. Pemeriksaan otomatis aktif setiap 20 detik.";
}

async function checkForNewOrders() {
  const { data, error } = await db
    .from("orders")
    .select("id, order_number, customer_name, total")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Gagal memeriksa pesanan baru:", error.message);
    return;
  }

  const currentOrders = data || [];

  // Pemeriksaan pertama hanya membuat daftar awal, tidak menandai pesanan lama sebagai baru.
  if (!orderNotificationInitialized) {
    currentOrders.forEach(order => knownOrderIds.add(order.id));
    orderNotificationInitialized = true;
    updateOrderNotificationMessage();
    return;
  }

  const freshOrders = currentOrders.filter(order => !knownOrderIds.has(order.id));

  currentOrders.forEach(order => knownOrderIds.add(order.id));

  if (freshOrders.length === 0) return;

  newOrderCount += freshOrders.length;
  updateOrderNotificationMessage();

  freshOrders.forEach(order => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Pesanan baru YupiStore ♡", {
        body: `${order.order_number} — ${order.customer_name} — ${formatPrice(order.total)}`
      });
    }
  });

  await loadOrders();
}

async function startOrderNotifications() {
  setupOrderNotificationUI();

  if (orderNotificationTimer) {
    clearInterval(orderNotificationTimer);
  }

  knownOrderIds = new Set();
  orderNotificationInitialized = false;
  newOrderCount = 0;

  await checkForNewOrders();

  orderNotificationTimer = setInterval(checkForNewOrders, 20000);
}

function stopOrderNotifications() {
  if (orderNotificationTimer) {
    clearInterval(orderNotificationTimer);
    orderNotificationTimer = null;
  }
}

// ========================================
// RIWAYAT AKTIVITAS ADMIN
// ========================================

async function logAdminActivity(activity, description) {
  try {
    const {
      data: { user },
      error: userError
    } = await db.auth.getUser();

    if (userError) throw userError;
    if (!user) return;

    const { error } = await db
      .from("admin_activity_logs")
      .insert({
        admin_id: user.id,
        activity,
        description
      });

    if (error) throw error;

  } catch (error) {
    console.error("Gagal mencatat aktivitas:", error);
  }
}

async function loadActivity() {
  const list = document.getElementById("activity-list");
  if (!list) return;

  list.textContent = "Memuat riwayat...";

  const { data, error } = await db
    .from("admin_activity_logs")
    .select("activity, description, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    list.textContent = "Gagal memuat riwayat: " + error.message;
    return;
  }

  list.innerHTML = "";

  if (!data || data.length === 0) {
    list.textContent = "Belum ada aktivitas.";
    return;
  }

  data.forEach(item => {
    const card = document.createElement("div");
    card.className = "admin-product-card";

    const title = document.createElement("h3");
    title.textContent = item.activity;

    const description = document.createElement("p");
    description.textContent = item.description || "";

    const date = document.createElement("small");
    date.textContent =
      new Date(item.created_at).toLocaleString("id-ID");

    card.append(title, description, date);
    list.appendChild(card);
  });
}

// ========================================
// CEK SESSION
// ========================================

async function checkSession() {
  try {
    const {
      data: { session },
      error
    } = await db.auth.getSession();

    if (error) throw error;

    if (!session) {
      loginSection.hidden = false;
      dashboard.hidden = true;
      return;
    }

    const success = await verifyAdmin();

    if (!success) {
      loginSection.hidden = false;
      dashboard.hidden = true;
      loginMessage.textContent =
        "Silakan login menggunakan akun admin.";
    }

      } catch (error) {
    dashboard.hidden = true;
    loginSection.hidden = false;

    loginMessage.textContent =
      "Gagal memeriksa sesi: " + error.message;

    console.error("Cek session:", error);
  }
}

// ========================================
// INISIALISASI ADMIN
// ========================================

const refreshActivityButton =
  document.getElementById("refresh-activity");

if (refreshActivityButton) {
  refreshActivityButton.addEventListener("click", loadActivity);
}

const activityMenuLink =
  document.querySelector('#admin-menu a[href="#activity"]');

if (activityMenuLink) {
  activityMenuLink.addEventListener("click", loadActivity);
}

document.addEventListener("DOMContentLoaded", async () => {
  loginSection.hidden = false;
  dashboard.hidden = true;

  await checkSession();
});


/* =================================
   YUPISTORE — ADMIN WINDOW SYSTEM
================================= */

document.addEventListener("click", function(event) {
  const button = event.target.closest("[data-window]");

  if (button) {
    const targetId = button.dataset.window;
    const section = document.getElementById(targetId);

    if (!section) return;

    section.classList.add("window-open");

    if (!section.querySelector(".window-close")) {
      const closeButton = document.createElement("button");
      closeButton.type = "button";
      closeButton.className = "window-close";
      closeButton.textContent = "× Tutup";

      closeButton.addEventListener("click", function() {
        section.classList.remove("window-open");
      });

      section.querySelector("h2")?.after(closeButton);
    }

    section.scrollIntoView({ behavior: "smooth" });
  }
});


/* YUPISTORE ADMIN — WINDOW SYSTEM */

document.addEventListener("click", function(event) {
  const closeButton = event.target.closest(".window-close");

  if (closeButton) {
    event.preventDefault();

    const section = closeButton.closest("section");
    if (section) {
      section.classList.remove("window-open");
    }
    return;
  }

  const menuButton = event.target.closest("[data-window]");

  if (menuButton) {
    const section = document.getElementById(
      menuButton.dataset.window
    );

    if (section) {
      section.classList.add("window-open");

      if (!section.querySelector(".window-close")) {
        const close = document.createElement("button");
        close.type = "button";
        close.className = "window-close";
        close.textContent = "× Tutup";

        section.querySelector("h2")?.after(close);
      }

      section.scrollIntoView({ behavior: "smooth" });
    }
  }
});


