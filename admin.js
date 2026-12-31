
// =====================================
// YUPISTORE 2027 — ADMIN AUTH
// =====================================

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

// TAMPILKAN DASHBOARD
async function verifyAdmin() {
  const { data: { session }, error: sessionError } =
    await db.auth.getSession();

  if (sessionError || !session) return false;

  const { data, error } = await db.rpc("is_admin");

  if (error || data !== true) {
    await db.auth.signOut();
    return false;
  }

  loginSection.hidden = true;
  dashboard.hidden = false;
  footer.hidden = false;

  return true;
}

// LOGIN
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

    if (error) {
      loginMessage.textContent = "Login gagal: " + error.message;
      return;
    }

    const success = await verifyAdmin();

    if (!success) {
      loginMessage.textContent =
        "Akun ini tidak memiliki akses admin.";
      return;
    }

    loginMessage.textContent = "Login berhasil!";

  } catch (error) {
    loginMessage.textContent =
      "Kesalahan: " + error.message;
  } finally {
    button.disabled = false;
  }
});

// LOGOUT
document.getElementById("logout-button")
  .addEventListener("click", async function() {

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

// PERIKSA SESI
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

