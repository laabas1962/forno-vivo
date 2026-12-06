import { getAuthToken, logoutUser } from "./authService";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) {
      logoutUser();
    }
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
}

export function fetchProducts() {
  return apiRequest("/api/products");
}

export function fetchCart() {
  return apiRequest("/api/cart");
}

export function addToBackendCart(pizzaId, quantity = 1) {
  return apiRequest("/api/cart", {
    method: "POST",
    body: JSON.stringify({ pizza_id: pizzaId, quantity }),
  });
}

export function removeFromBackendCart(pizzaId) {
  return apiRequest(`/api/cart/${pizzaId}`, {
    method: "DELETE",
  });
}

export function placeOrder(idempotencyKey) {
  return apiRequest("/api/orders", {
    method: "POST",
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
  });
}

export function fetchOrders() {
  return apiRequest("/api/orders");
}
