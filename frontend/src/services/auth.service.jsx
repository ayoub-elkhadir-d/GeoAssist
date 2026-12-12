import api from "./api";

export async function loginUser(email, password) {
  const response = await api.post("/api/auth/login", {
    email,
    password,
  });

  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get("/api/auth/me");
  return response.data.user;
}

export function logoutUser() {
  localStorage.removeItem("geoassist_token");
  localStorage.removeItem("geoassist_user");

  api.post("/api/auth/logout").catch(() => {});
}