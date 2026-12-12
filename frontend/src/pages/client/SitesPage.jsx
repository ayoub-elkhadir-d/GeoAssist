
import { useEffect, useState } from "react";
import { getSectors } from "../../services/sectors.service";
import { createSite, getSites, updateSite, } from "../../services/sites.service";
import { getInterventions } from "../../services/interventions.service";
import { MapPinPlus,SaveCheck } from "lucide-react";


import SiteList from "../../components/SiteList";
import Modal from "../../components/modal/modal";
import PageHeader from "../../components/PageHeader";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";
import MapView from "../../components/MapView";

const emptyForm = {
  name: "",
  address: "",
  sector: "",
  longitude: "",
  latitude: "",
};

export default function SitesPage() {
  const [showModal, setShowModal] = useState(false);
  const [selectedSite, setSelectedSite] = useState(null);
  const [sites, setSites] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [locationLocked, setLocationLocked] = useState(false);
  const [interventionSiteIds, setInterventionSiteIds] = useState([]);

  useEffect(function () {
    async function loadData() {
      try {
        const results = await Promise.all([
          getSites(),
          getSectors(),
          getInterventions(),
        ]);

        setSites(results[0]);
        setSectors(results[1]);
        const usedSiteIds = [];
        results[2].forEach(function (intervention) {
          if (intervention.site?._id) {
            usedSiteIds.push(intervention.site._id);
          }
        });
        setInterventionSiteIds(usedSiteIds);
      } catch (requestError) {
        let message = "Impossible de charger les sites.";

        if (requestError.response?.data?.error) {
          message = requestError.response.data.error;
        }

        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  function handleChange(event) {
    const name = event.target.name;
    const value = event.target.value;

    const updatedForm = Object.assign({}, form);
    updatedForm[name] = value;

    setForm(updatedForm);
  }

  function openCreateModal() {
    setEditingId(null);
    setLocationLocked(false);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function startEditing(site) {
    setEditingId(site._id);
    let isLocked = false;
    if (interventionSiteIds.includes(site._id)) {
      isLocked = true;
    }
    setLocationLocked(isLocked);

    let sectorId = site.sector;

    if (typeof site.sector === "object" && site.sector !== null) {
      sectorId = site.sector._id;
    }

    let longitude = "";
    let latitude = "";

    if (site.location && site.location.coordinates) {
      longitude = site.location.coordinates[0].toString();
      latitude = site.location.coordinates[1].toString();
    }

    setForm({
      name: site.name,
      address: site.address,
      sector: sectorId,
      longitude: longitude,
      latitude: latitude,
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function resetForm() {
    setEditingId(null);
    setLocationLocked(false);
    setForm(emptyForm);
    setShowModal(false);
    setError("");
  }

  function showSiteDetails(site) {
    setSelectedSite(site);
  }

  function closeSiteDetails() {
    setSelectedSite(null);
  }

  function editSelectedSite() {
    if (selectedSite !== null) {
      setSelectedSite(null);
      startEditing(selectedSite);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.name.trim() === "" || form.address.trim() === "" || form.sector === "") {
      setError("Le nom, l'adresse et le secteur sont obligatoires.");
      return;
    }

    const longitude = Number(form.longitude);
    const latitude = Number(form.latitude);

    if (form.longitude === "" || form.latitude === "") {
      setError("Veuillez sélectionner une position sur la carte.");
      return;
    }

    if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) {
      setError("Veuillez saisir une longitude et une latitude valides.");
      return;
    }

    setSaving(true);

    try {
      const siteData = {
        name: form.name.trim(),
        address: form.address.trim(),
      };

      if (!locationLocked) {
        siteData.sector = form.sector;
        siteData.location = {
          type: "Point",
          coordinates: [longitude, latitude],
        };
      }

      if (editingId !== null) {
        const updatedSite = await updateSite(editingId, siteData);

        const updatedSites = sites.map(function (site) {
          if (site._id === editingId) {
            return updatedSite;
          }

          return site;
        });

        setSites(updatedSites);
        setSuccess("Site modifié.");
      } else {
        const newSite = await createSite(siteData);

        const updatedSites = sites.concat(newSite);

        setSites(updatedSites);
        setSuccess("Site créé.");
      }

      resetForm();
    } catch (requestError) {
      let message = "Impossible d'enregistrer le site.";

      if (requestError.response?.data?.error) {
        message = requestError.response.data.error;
      }

      setError(message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <Loading />;
  }

  let formTitle = "Ajouter un site";
  let buttonText = "Créer";

  if (editingId !== null) {
    formTitle = "Modifier le site";
    buttonText = "Modifier";
  }

  if (saving) {
    buttonText = "Enregistrement...";
  }

  let selectedLocation = null;
  if (form.longitude !== "" && form.latitude !== "") {
    selectedLocation = [Number(form.longitude), Number(form.latitude)];
  }

  function handleMapLocationChange(latitude, longitude) {
    const updatedForm = Object.assign({}, form);
    updatedForm.latitude = latitude.toFixed(6);
    updatedForm.longitude = longitude.toFixed(6);
    setForm(updatedForm);
  }

  return (
    <main className="content-page">
      <PageHeader eyebrow="ESPACE CLIENT" title="Mes sites">
        <button type="button" className="primary-button" onClick={openCreateModal}>
          <MapPinPlus />
          Ajouter un site
        </button>
      </PageHeader>

      {error !== "" && !showModal && (
        <div className="alert alert-error">{error}</div>
      )}

      {success !== "" && (
        <div className="alert alert-success">{success}</div>
      )}

      <section className="panel">
        <div className="panel-heading">
          <h2>Liste des sites</h2>
        </div>

        {sites.length === 0 && (
          <EmptyState text="Aucun site enregistré." />
        )}

        {sites.length > 0 && (
          <div className="site-list">
            <SiteList sites={sites} startEditing={startEditing} showDetails={showSiteDetails} />
          </div>
        )}
      </section>

      <Modal isOpen={selectedSite !== null} onClose={closeSiteDetails} title="Détails du site" >
        {selectedSite !== null && (
          <div className="site-details">
            <h3>{selectedSite.name}</h3>
            <p><strong>Adresse :</strong> {selectedSite.address}</p>
            <p>
              <strong>Secteur :</strong>{" "}
              {typeof selectedSite.sector === "object" && selectedSite.sector !== null
                ? selectedSite.sector.name
                : "Non renseigné"}
            </p>
            {selectedSite.location?.coordinates && (
              <p>
                <strong>Coordonnées :</strong>{" "}
                {selectedSite.location.coordinates[1]},{" "}
                {selectedSite.location.coordinates[0]}
              </p>
            )}
            <button type="button" className="primary-button" onClick={editSelectedSite}>
              Modifier
            </button>
          </div>
        )}
      </Modal>

      <Modal isOpen={showModal} onClose={resetForm} title={formTitle} >
        {error !== "" && (
          <div className="alert alert-error">{error}</div>
        )}

        <form className="standard-form" onSubmit={handleSubmit}>
          <label htmlFor="site-name">Nom</label>
          <input id="site-name" name="name" placeholder=" Enter Name .." value={form.name} onChange={handleChange} />

          <label htmlFor="site-address">Adresse</label>
          <input id="site-address" name="address" placeholder=" Enter Address .." value={form.address} onChange={handleChange} />

          <label htmlFor="site-sector">Secteur</label>
          <select
            id="site-sector"
            name="sector"
            value={form.sector}
            onChange={handleChange}
            disabled={locationLocked}
          >
            <option value="">Sélectionner un secteur</option>

            {sectors.map(function (sector) {
              return (
                <option key={sector._id} value={sector._id}>
                  {sector.name}
                </option>
              );
            })}
          </select>

          <label>Position du site</label>
          {locationLocked && (
            <p className="map-help">
              Cette position ne peut pas être modifiée car elle est utilisée par une intervention historique.
            </p>
          )}
          {!locationLocked && (
            <p className="map-help">
              Cliquez sur la carte pour sélectionner ou déplacer le marqueur.
            </p>
          )}
          {selectedLocation !== null && (
            <p className="selected-coordinates">
              Latitude : {form.latitude} — Longitude : {form.longitude}
            </p>
          )}
          <MapView
            location={selectedLocation}
            onLocationChange={handleMapLocationChange}
            interactive={!locationLocked}
            height={320}
          />

          <button className="primary-button" type="submit" disabled={saving} >
            <SaveCheck />
            {buttonText}
          </button>
        </form>
      </Modal>
    </main>
  );
}
