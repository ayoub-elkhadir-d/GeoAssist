import api from "./api";

export async function getSites() {
  const response = await api.get("/api/sites");
  return response.data.sites;
}

export async function createSite(siteData) {
  const response = await api.post("/api/sites", siteData);
  return response.data.site;
}

export async function updateSite(siteId, updates) {
  const response = await api.patch(`/api/sites/${siteId}`, updates);
  return response.data.site;
}