
async function loadProducts() {
  const container = document.getElementById("products");
  const message = document.getElementById("product-message");

  if (!container) return;

  message.textContent = "Memuat produk...";
  container.innerHTML = "";

  const { data, error } = await db
    .from("products")
    .select("id, category_id, name, description, subcategory, server, price, stock, image, is_active")
    .eq("is_active", true);

  if (error) {
    message.textContent = "Produk belum dapat dimuat.";
    console.error(error.message);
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

    if (product.image) {
      const img = document.createElement("img");
      img.src = product.image;
      img.alt = product.name;
      card.appendChild(img);
    }

    const name = document.createElement("h3");
    name.textContent = product.name;
    card.appendChild(name);

    const description = document.createElement("p");
    description.textContent = product.description || "";
    card.appendChild(description);

    const server = document.createElement("p");
    server.textContent = product.server || "";
    card.appendChild(server);

    const price = document.createElement("p");
    price.textContent = "Rp " +
      Number(product.price).toLocaleString("id-ID");
    card.appendChild(price);

    const stock = document.createElement("p");
    stock.textContent = "Stok: " + product.stock;
    card.appendChild(stock);

    container.appendChild(card);
  });
}

loadProducts();
