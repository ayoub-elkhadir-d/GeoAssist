import api from "./api";

export async function getSectors() {
  const response = await api.get("/api/secteurs");
  return response.data.sectors;
}