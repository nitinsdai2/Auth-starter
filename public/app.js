const apiBaseUrl = window.location.origin;
const tokenStorageKey = "auth_api_token";
const userStorageKey = "auth_api_user";

const elements = {
  apiBaseUrl: document.getElementById("api-base-url"),
  badge: document.getElementById("connection-badge"),
  feedback: document.getElementById("feedback"),
  registerForm: document.getElementById("register-form"),
  loginForm: document.getElementById("login-form"),
  updateForm: document.getElementById("update-form"),
  refreshProfileButton: document.getElementById("refresh-profile"),
  logoutButton: document.getElementById("logout-button"),
  profileName: document.getElementById("profile-name"),
  profileEmail: document.getElementById("profile-email"),

  tabButtons: document.querySelectorAll("[data-tab-target]"),
  tabPanels: document.querySelectorAll(".tab-panel")
};

elements.apiBaseUrl.textContent = apiBaseUrl;

function getToken() {
  return localStorage.getItem(tokenStorageKey) || "";
}

function setToken(token) {
  if (token) {
    localStorage.setItem(tokenStorageKey, token);
  } else {
    localStorage.removeItem(tokenStorageKey);
  }
}

function getStoredUser() {
  const raw = localStorage.getItem(userStorageKey);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(userStorageKey);
    return null;
  }
}

function setStoredUser(user) {
  if (user) {
    localStorage.setItem(userStorageKey, JSON.stringify(user));
  } else {
    localStorage.removeItem(userStorageKey);
  }
}

function showFeedback(type, message) {
  elements.feedback.className = `feedback ${type}`;
  elements.feedback.textContent = message;
}

function clearFeedback() {
  elements.feedback.className = "feedback hidden";
  elements.feedback.textContent = "";
}

function setBadge(state, label) {
  elements.badge.className = `status-badge ${state}`;
  elements.badge.textContent = label;
}

function updateProfileView(user) {
  if (!user) {
    elements.profileName.textContent = "No active session";
    elements.profileEmail.textContent = "Sign in to load account details.";
    return;
  }

  elements.profileName.textContent = user.name;
  elements.profileEmail.textContent = user.email;
}

function activateTab(panelId) {
  elements.tabButtons.forEach((button) => {
    button.classList.toggle(
      "active",
      button.getAttribute("data-tab-target") === panelId
    );
  });

  elements.tabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === panelId);
  });
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

async function checkHealth() {
  try {
    await request("/api/health", {
      method: "GET",
      headers: {}
    });
    setBadge("online", "API Online");
  } catch (error) {
    setBadge("offline", "API Unavailable");
    showFeedback("error", error.message);
  }
}

async function loadProfile() {
  const token = getToken();

  if (!token) {
    updateProfileView(null);
    return;
  }

  try {
    const data = await request("/api/profile", {
      method: "GET"
    });
    setStoredUser(data.user);
    updateProfileView(data.user);
  } catch (error) {
    setToken("");
    setStoredUser(null);
    updateProfileView(null);
    showFeedback("error", error.message);
  }
}

elements.tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    clearFeedback();
    activateTab(button.getAttribute("data-tab-target"));
  });
});

elements.registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFeedback();

  const form = event.currentTarget;
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const data = await request("/api/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    showFeedback("success", data.message);
    form.reset();
    activateTab("login-panel");
  } catch (error) {
    showFeedback("error", error.message);
  }
});

elements.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFeedback();

  const form = event.currentTarget;
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const data = await request("/api/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    setToken(data.token);
    setStoredUser(data.user);
    updateProfileView(data.user);
    showFeedback("success", data.message);
    form.reset();
    activateTab("profile-panel");
  } catch (error) {
    showFeedback("error", error.message);
  }
});

elements.updateForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearFeedback();

  const form = event.currentTarget;
  const formData = new FormData(form);
  const payload = Object.fromEntries(
    [...formData.entries()].filter(([, value]) => String(value).trim())
  );

  try {
    const data = await request("/api/profile", {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    setStoredUser(data.user);
    updateProfileView(data.user);
    showFeedback("success", data.message);
    form.reset();
  } catch (error) {
    showFeedback("error", error.message);
  }
});

elements.refreshProfileButton.addEventListener("click", async () => {
  clearFeedback();
  await loadProfile();
});

elements.logoutButton.addEventListener("click", () => {
  setToken("");
  setStoredUser(null);
  updateProfileView(null);
  clearFeedback();
  activateTab("login-panel");
});

const initialUser = getStoredUser();
updateProfileView(initialUser);
checkHealth();
loadProfile();
