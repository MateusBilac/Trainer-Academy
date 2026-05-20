const AUTH_STORAGE_KEYS = {
  USERS: "trainer_academy_users_v1",
  CURRENT: "trainer_academy_current_user_v1",
};

function getUsers() {
  const raw = localStorage.getItem(AUTH_STORAGE_KEYS.USERS);
  if (!raw) return [];
  try {
    return JSON.parse(raw) || [];
  } catch {
    return [];
  }
}

function setUsers(users) {
  localStorage.setItem(AUTH_STORAGE_KEYS.USERS, JSON.stringify(users));
}

function getCurrentUser() {
  const raw = localStorage.getItem(AUTH_STORAGE_KEYS.CURRENT);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setCurrentUser(user) {
  localStorage.setItem(AUTH_STORAGE_KEYS.CURRENT, JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem(AUTH_STORAGE_KEYS.CURRENT);
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function showMessage(el, message, isError = true) {
  if (!el) return;
  el.textContent = message || "";
  el.classList.toggle("auth-message--error", !!isError);
  el.classList.toggle("auth-message--success", !isError);
}

function switchTab(target) {
  const loginForm = document.querySelector('[data-form="login"]');
  const signupForm = document.querySelector('[data-form="signup"]');
  const loginTab = document.querySelector("#login-tab");
  const signupTab = document.querySelector("#signup-tab");

  const showLogin = target === "login";

  if (showLogin) {
    loginForm?.classList.remove("auth-form-hidden");
    signupForm?.classList.add("auth-form-hidden");
    loginTab?.classList.add("auth-tab-active");
    signupTab?.classList.remove("auth-tab-active");
    loginTab?.setAttribute("aria-selected", "true");
    signupTab?.setAttribute("aria-selected", "false");
  } else {
    signupForm?.classList.remove("auth-form-hidden");
    loginForm?.classList.add("auth-form-hidden");
    signupTab?.classList.add("auth-tab-active");
    loginTab?.classList.remove("auth-tab-active");
    signupTab?.setAttribute("aria-selected", "true");
    loginTab?.setAttribute("aria-selected", "false");
  }
}

function bindAuthTabs() {
  const loginTab = document.querySelector("#login-tab");
  const signupTab = document.querySelector("#signup-tab");

  loginTab?.addEventListener("click", () => switchTab("login"));
  signupTab?.addEventListener("click", () => switchTab("signup"));

  document.querySelectorAll("[data-switch]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-switch")));
  });
}

function bindLogin() {
  const form = document.querySelector("#login-form");
  const messageEl = document.querySelector("#login-message");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = normalizeEmail(form.email.value);
    const password = String(form.password.value || "");

    if (!email || !password) {
      showMessage(messageEl, "Preencha email e senha.", true);
      return;
    }

    const users = getUsers();
    const user = users.find((u) => normalizeEmail(u.email) === email);

    if (!user || user.password !== password) {
      showMessage(messageEl, "Email ou senha inválidos.", true);
      return;
    }

    setCurrentUser({ id: user.id, name: user.name, email: user.email });
    showMessage(messageEl, "Login realizado com sucesso!", false);

    const redirectTo = sessionStorage.getItem("trainer_academy_redirect") || "./index.html";
    sessionStorage.removeItem("trainer_academy_redirect");
    window.location.href = redirectTo;
  });
}

function bindSignup() {
  const form = document.querySelector("#signup-form");
  const messageEl = document.querySelector("#signup-message");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = String(form.name.value || "").trim();
    const email = normalizeEmail(form.email.value);
    const password = String(form.password.value || "");

    if (!name || !email || !password) {
      showMessage(messageEl, "Preencha nome, email e senha.", true);
      return;
    }

    if (password.length < 4) {
      showMessage(messageEl, "A senha deve ter pelo menos 4 caracteres.", true);
      return;
    }

    const users = getUsers();
    const exists = users.some((u) => normalizeEmail(u.email) === email);

    if (exists) {
      showMessage(messageEl, "Já existe uma conta com esse email.", true);
      return;
    }

    const newUser = {
      id: crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()),
      name,
      email,
      password,
    };

    users.push(newUser);
    setUsers(users);

    setCurrentUser({ id: newUser.id, name: newUser.name, email: newUser.email });
    showMessage(messageEl, "Conta criada com sucesso!", false);

    const redirectTo = sessionStorage.getItem("trainer_academy_redirect") || "./index.html";
    sessionStorage.removeItem("trainer_academy_redirect");
    window.location.href = redirectTo;
  });
}

function bindLogout() {
  const logoutBtn = document.querySelector("#logout-btn");
  logoutBtn?.addEventListener("click", () => {
    clearCurrentUser();
    window.location.href = "./login.html";
  });
}


window.TrainerAcademyAuth = {
  getCurrentUser,
  clearCurrentUser,
  // (sem bloqueio obrigatório nesta versão)
};

window.addEventListener("DOMContentLoaded", () => {
  bindAuthTabs();
  bindLogin();
  bindSignup();
  bindLogout();
});

