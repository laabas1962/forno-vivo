const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const TOKEN_KEY = "fv_token";
const USER_KEY = "fv_user";
export const AUTH_EVENT = "fv-auth-change";

function notifyAuthChange() {
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  notifyAuthChange();
}

export function logoutUser() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  notifyAuthChange();
}

// LOGIN -> POST /api/auth/login
export const loginUser = async (email, password) => {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Unable to sign in.");
    err.status = res.status;
    throw err;
  }

  saveSession(data.token, data.user);
  return data.user;
};

// REGISTER -> POST /api/auth/register (then auto-login for JWT)
export const registerUser = async (fullName, email, phone, password) => {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: fullName,
      email,
      phone: phone || null,
      password,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Unable to create account.");
    err.status = res.status;
    throw err;
  }

  return loginUser(email, password);
};

// VERIFY SESSION -> GET /api/auth/me
export const fetchMe = async () => {
  const token = getAuthToken();
  if (!token) return null;

  const res = await fetch(`${API_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 404) logoutUser();
    return null;
  }

  const user = await res.json();
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
};
