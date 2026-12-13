import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Navigation } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import MapView from "../../components/MapView";
import {
  getTechnicianProfile,
  updateTechnicianAvailability,
  updateTechnicianPosition,
} from "../../services/technicians.service";

export default function TechnicianDashboardPage() {
  const [available, setAvailable] = useState(false);
  const [longitude, setLongitude] = useState("");
  const [latitude, setLatitude] = useState("");
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [savingPosition, setSavingPosition] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(function () {
    async function loadProfile() {
      try {
        const profile = await getTechnicianProfile();
        setAvailable(profile.available);
        if (profile.position?.coordinates) {
          setLongitude(profile.position.coordinates[0].toString());
          setLatitude(profile.position.coordinates[1].toString());
        }
      } catch (requestError) {
        let message = "Impossible de charger votre profil.";
        if (requestError.response?.data?.error) {
          message = requestError.response.data.error;
        }
        setError(message);
      }
    }

    loadProfile();
  }, []);

  async function handleAvailabilityChange(event) {
    const nextValue = event.target.checked;
    setError("");
    setSuccess("");
    setSavingAvailability(true);

    try {
      await updateTechnicianAvailability(nextValue);
      setAvailable(nextValue);
      setSuccess(
        nextValue
          ? "Vous êtes maintenant disponible."
          : "Vous êtes maintenant indisponible.",
      );
    } catch (requestError) {
      let message = "Impossible de modifier votre disponibilité.";
      if (requestError.response?.data?.error) {
        message = requestError.response.data.error;
      }
      setError(message);
    } finally {
      setSavingAvailability(false);
    }
  }

  async function savePosition(nextLongitude, nextLatitude) {
    setError("");
    setSuccess("");
    setSavingPosition(true);

    try {
      await updateTechnicianPosition(nextLongitude, nextLatitude);
      setLongitude(nextLongitude.toString());
      setLatitude(nextLatitude.toString());
      setSuccess("Votre position a été enregistrée.");
    } catch (requestError) {
      let message = "Impossible d'enregistrer votre position.";
      if (requestError.response?.data?.error) {
        message = requestError.response.data.error;
      }
      setError(message);
    } finally {
      setSavingPosition(false);
    }
  }

  function handleGeolocation() {
    if (!navigator.geolocation) {
      setError("La géolocalisation n'est pas disponible sur votre appareil.");
      return;
    }

    setError("");
    navigator.geolocation.getCurrentPosition(
      function (position) {
        const nextLatitude = position.coords.latitude;
        const nextLongitude = position.coords.longitude;
        savePosition(nextLongitude, nextLatitude);
      },
      function () {
        setError("Votre position n'a pas pu être obtenue.");
      },
    );
  }

  async function handlePositionSubmit(event) {
    event.preventDefault();

    if (longitude === "" || latitude === "") {
      setError("Veuillez sélectionner une position sur la carte.");
      return;
    }

    const nextLongitude = Number(longitude);
    const nextLatitude = Number(latitude);

    if (!Number.isFinite(nextLongitude) || !Number.isFinite(nextLatitude)) {
      setError("Veuillez saisir une longitude et une latitude valides.");
      return;
    }

    await savePosition(nextLongitude, nextLatitude);
  }

  function handleMapPositionChange(latitude, longitude) {
    setLongitude(longitude.toFixed(6));
    setLatitude(latitude.toFixed(6));
  }

  let selectedLocation = null;
  if (longitude !== "" && latitude !== "") {
    const longitudeNumber = Number(longitude);
    const latitudeNumber = Number(latitude);
    if (Number.isFinite(longitudeNumber) && Number.isFinite(latitudeNumber)) {
      selectedLocation = [longitudeNumber, latitudeNumber];
    }
  }

  return (
    <main className="content-page">
      <PageHeader
        eyebrow="ESPACE TECHNICIEN"
        title="Tableau de bord"
      >
        <Link className="primary-button compact-button" to="/technician/proches">
          Interventions proches
        </Link>
      </PageHeader>

      {error !== "" && <div className="alert alert-error">{error}</div>}
      {success !== "" && <div className="alert alert-success">{success}</div>}

      <div className="two-column-layout">
        <section className="panel">
          <h2>Disponibilité</h2>
          <p className="panel-description">
            Un technicien commence indisponible.
          </p>
          <label className="availability-toggle">
            <input
              type="checkbox"
              checked={available}
              onChange={handleAvailabilityChange}
              disabled={savingAvailability}
            />
            <span>Disponible pour les missions</span>
          </label>
        </section>

        <section className="panel">
          <h2>Ma position</h2>
          <p className="panel-description">
            Utilisez votre position actuelle ou sélectionnez-la sur la carte.
          </p>

          <button
            type="button"
            className="secondary-button geolocation-button"
            onClick={handleGeolocation}
            disabled={savingPosition}
          >
            <Navigation size={16} />
            Utiliser ma position
          </button>

          {selectedLocation !== null && (
            <p className="selected-coordinates">
              Latitude : {latitude} — Longitude : {longitude}
            </p>
          )}
          <MapView
            location={selectedLocation}
            onLocationChange={handleMapPositionChange}
            interactive={true}
            height={330}
          />

          <form className="standard-form" onSubmit={handlePositionSubmit}>
            <button
              type="submit"
              className="primary-button"
              disabled={savingPosition}
            >
              <MapPin size={16} />
              {savingPosition ? "Enregistrement..." : "Enregistrer"}
            </button>
          </form>
        </section>
      </div>

      <section className="panel technician-shortcuts">
        <h2>Accès rapide</h2>
        <div className="shortcut-list">
          <Link to="/technician/proches">Rechercher à proximité</Link>
          <Link to="/technician/missions">Voir mes missions</Link>
        </div>
      </section>
    </main>
  );
}
