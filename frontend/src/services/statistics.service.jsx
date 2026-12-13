import api from "./api";

export async function getStatistics(filters = {}) {
  const response = await api.get("/api/statistiques/secteurs", { params: filters });
  return response.data.statistics;
}