import api from "./api";

export async function getTechnicianProfile() {
  const response = await api.get("/api/techniciens/me");
  return response.data.technician;
}

export async function updateTechnicianPosition(longitude, latitude) {
  const response = await api.patch("/api/techniciens/me/position", {
    position: {
      type: "Point",
      coordinates: [longitude, latitude],
    },
  });
  return response.data.technician;
}

export async function updateTechnicianAvailability(available) {
  const response = await api.patch("/api/techniciens/me/disponibilite", {
    available,
  });
  return response.data.technician;
}