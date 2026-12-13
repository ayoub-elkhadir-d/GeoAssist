import { useEffect, useState } from "react";
import { Navigation } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import EmptyState from "../../components/EmptyState";
import Loading from "../../components/Loading";
import MapView from "../../components/MapView";
import {
  claimIntervention,
  getNearbyInterventions,
} from "../../services/interventions.service";
import { getTechnicianProfile } from "../../services/technicians.service";

export default function NearbyInterventionsPage() {
  const [radius, setRadius] = useState("5");
  const [interventions, setInterventions] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [claimingId, setClaimingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [technicianLocation, setTechnicianLocation] = useState(null);
  const [selectedIntervention, setSelectedIntervention] = useState(null);

  useEffect(function () {
    async function loadPosition() {
      try {
        const profile = await getTechnicianProfile();
        if (profile.position?.coordinates) {
          setTechnicianLocation(profile.position.coordinates);
        }
      } catch {
        setTechnicianLocation(null);
      }
    }

    loadPosition();
  }, []);

  async function handleSearch(event) {
    event.preventDefault();

    const radiusKm = Number(radius);
    if (!Number.isFinite(radiusKm) || radiusKm < 0.1 || radiusKm > 50) {
      setError("Le rayon doit être compris entre 0,1 et 50 km.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    setHasSearched(true);

    try {
      const result = await getNearbyInterventions(radiusKm);
      setInterventions(result);
      setSelectedIntervention(null);
    } catch (requestError) {
      let message = "Impossible de rechercher les interventions proches.";
      if (requestError.response?.data?.error) {
        message = requestError.response.data.error;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleClaim(interventionId) {
    const radiusKm = Number(radius);
    setClaimingId(interventionId);
    setError("");
    setSuccess("");

    try {
      await claimIntervention(interventionId, radiusKm);
      const updatedList = interventions.filter(function (intervention) {
        return intervention._id !== interventionId;
      });
      setInterventions(updatedList);
      setSelectedIntervention(null);
      setSuccess("Intervention prise en charge.");
    } catch (requestError) {
      let message = "Impossible de prendre cette intervention.";
      if (requestError.response?.data?.error) {
        message = requestError.response.data.error;
      }
      setError(message);
    } finally {
      setClaimingId("");
    }
  }

  let mapMarkers = interventions.map(function (intervention) {
    let popupDescription = intervention.sector || "";
    if (intervention.distanceKm !== undefined) {
      popupDescription = popupDescription +
        " — " + intervention.distanceKm.toFixed(2) + " km";
    }

    return {
      id: intervention._id,
      location: intervention.location,
      popup: {
        title: intervention.title,
        description: popupDescription,
      },
      onClick: function () {
        setSelectedIntervention(intervention);
      },
    };
  });

  let mapCenter = null;
  if (technicianLocation !== null) {
    mapCenter = [technicianLocation[1], technicianLocation[0]];
  }

  return (
    <main className="content-page">
      <PageHeader eyebrow="ESPACE TECHNICIEN" title="Interventions proches" />

      <section className="panel">
        <form className="radius-form" onSubmit={handleSearch}>
          <label htmlFor="radius">Rayon de recherche (km)</label>
          <input
            id="radius"
            type="number"
            min="0.1"
            max="50"
            step="0.1"
            value={radius}
            onChange={function (event) {
              setRadius(event.target.value);
            }}
          />
          <button type="submit" className="primary-button" disabled={loading}>
            <Navigation size={16} />
            {loading ? "Recherche..." : "Rechercher"}
          </button>
        </form>
      </section>

      {error !== "" && <div className="alert alert-error">{error}</div>}
      {success !== "" && <div className="alert alert-success">{success}</div>}

      {loading && <Loading text="Recherche des interventions..." />}

      {!loading && interventions.length > 0 && (
        <section className="panel nearby-map-panel">
          <h2>Carte des interventions</h2>
        <MapView location={technicianLocation} markers={mapMarkers} center={mapCenter} interactive={false} height={380} />

          {selectedIntervention !== null && (
            <div className="selected-intervention">
              <h3>{selectedIntervention.title}</h3>
              <p>{selectedIntervention.siteName}</p>
              <p>{selectedIntervention.sector}</p>
              <strong>{selectedIntervention.distanceKm.toFixed(2)} km</strong>
              <button
                type="button"
                className="primary-button compact-button"
                onClick={function () {
                  handleClaim(selectedIntervention._id);
                }}
                disabled={claimingId !== ""}
              >
                Prendre
              </button>
            </div>
          )}
        </section>
      )}

      {!loading && hasSearched && interventions.length === 0 && (
        <EmptyState text="Aucune intervention ouverte dans ce rayon." />
      )}

      {!loading && interventions.length > 0 && (
        <section className="panel nearby-panel">
          <h2>Résultats</h2>
          <div className="intervention-list">
            {interventions.map(function (intervention) {
              return (
                <article className="intervention-card" key={intervention._id}>
                  <div>
                    <h3>{intervention.title}</h3>
                    <p>{intervention.siteName}</p>
                    <p>{intervention.sector}</p>
                  </div>
                  <div className="intervention-actions">
                    <strong>{intervention.distanceKm.toFixed(2)} km</strong>
                    <button
                      type="button"
                      className="primary-button compact-button"
                      onClick={function () {
                        handleClaim(intervention._id);
                      }}
                      disabled={claimingId !== ""}
                    >
                      {claimingId === intervention._id ? "Prise..." : "Prendre"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
