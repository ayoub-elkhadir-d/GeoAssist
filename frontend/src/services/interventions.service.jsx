import api from "./api";

export async function getInterventions(filters = {}) {
  const response = await api.get("/api/interventions", { params: filters });
  return response.data.interventions;
}

export async function getIntervention(interventionId) {
  const response = await api.get(`/api/interventions/${interventionId}`);
  return response.data.intervention;
}

export async function createIntervention(interventionData) {
  const response = await api.post("/api/interventions", interventionData);
  return response.data.intervention;
}

export async function addInterventionNote(interventionId, text) {
  const response = await api.post(`/api/interventions/${interventionId}/notes`, {
    text,
  });
  return response.data.note;
}

export async function getNearbyInterventions(radiusKm) {
  const response = await api.get("/api/interventions/proches", {
    params: { radiusKm },
  });
  return response.data.interventions;
}

export async function claimIntervention(interventionId, radiusKm) {
  const response = await api.patch(
    `/api/interventions/${interventionId}/prise-en-charge`,
    { radiusKm },
  );
  return response.data.intervention;
}

export async function updateInterventionStatus(interventionId, status) {
  const response = await api.patch(`/api/interventions/${interventionId}/statut`, {
    status,
  });
  return response.data.intervention;
}