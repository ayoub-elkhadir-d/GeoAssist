
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createIntervention, getInterventions } from "../../services/interventions.service";
import { getSites } from "../../services/sites.service";
import Modal from "../../components/modal/modal";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";
import { getSectors } from "../../services/sectors.service";

export default function InterventionsPage() {
  const [interventions, setInterventions] = useState([]);
  const [sites, setSites] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [sectorFilter, setSectorFilter] = useState("");
  const [showModal, setShowModal] = useState(false);

const [form, setForm] = useState({ title: "", description: "", siteId: "", });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(function () {
    async function loadData() {
      try {
        const results = await Promise.all([
          getInterventions(),
          getSites(),
          getSectors(),
        ]);

        setInterventions(results[0]);
        setSites(results[1]);
        setSectors(results[2]);
      } catch (requestError) {
        let message = "Impossible de charger les interventions.";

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

  async function handleFilterChange(event) {
    const status = event.target.value;

    setStatusFilter(status);
    setError("");

    try {
      let filters = {};

      if (status !== "") {
        filters = { status: status };
      }
      if (sectorFilter !== "") {
        filters.sector = sectorFilter;
      }
      const interventionList = await getInterventions(filters);
      setInterventions(interventionList);
    } catch (requestError) {
      let message = "Impossible de filtrer les interventions.";

      if (requestError.response?.data?.error) {
        message = requestError.response.data.error;
      }

      setError(message);
    }
  }

  async function handleSectorFilterChange(event) {
    const sector = event.target.value;
    setSectorFilter(sector);
    setError("");

    try {
      let filters = {};
      if (statusFilter !== "") {
        filters.status = statusFilter;
      }
      if (sector !== "") {
        filters.sector = sector;
      }

      const interventionList = await getInterventions(filters);
      setInterventions(interventionList);
    } catch (requestError) {
      let message = "Impossible de filtrer les interventions.";
      if (requestError.response?.data?.error) {
        message = requestError.response.data.error;
      }
      setError(message);
    }
  }

  function handleChange(event) {
    const name = event.target.name;
    const value = event.target.value;

    const updatedForm = Object.assign({}, form);
    updatedForm[name] = value;

    setForm(updatedForm);
  }

  function openCreateModal() {
     setForm({ title: "", description: "", siteId: "", });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.title.trim() === "" || form.description.trim() === "" || form.siteId === "") {
      setError("Le titre, la description et le site sont obligatoires.");
      return;
    }

    setSaving(true);

    try {
      const newIntervention = await createIntervention({
        title: form.title.trim(),
        description: form.description.trim(),
        siteId: form.siteId,
      });

      const updatedInterventions = [newIntervention].concat(interventions);
      setInterventions(updatedInterventions);

     setForm({ title: "", description: "", siteId: "", });

      setShowModal(false);
      setSuccess("Intervention créée.");
    } catch (requestError) {
      let message = "Impossible de créer l'intervention.";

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

  let submitText = "Créer l'intervention";

  if (saving) {
    submitText = "Création...";
  }

  return (
    <main className="content-page">

      <PageHeader eyebrow="ESPACE CLIENT" title="Mes interventions">
        <button className="primary-button" type="button" onClick={openCreateModal} disabled={sites.length === 0}>
          + Nouvelle intervention
        </button>
      </PageHeader>

      {error !== "" && !showModal && (
        <div className="alert alert-error">{error}</div>
      )}

      {success !== "" && (
        <div className="alert alert-success">{success}</div>
      )}

      {sites.length === 0 && (
        <EmptyState text="Créez au moins un site avant de déclarer une intervention." />
      )}

      <section className="panel">

        <div className="panel-heading">
          <h2>Liste des interventions</h2>
          <div className="filter-bar">
            <select className="filter-select" value={statusFilter} onChange={handleFilterChange} aria-label="Filtrer par statut">
              <option value="">Tous les statuts</option>
              <option value="open">Ouverte</option>
              <option value="assigned">Assignée</option>
              <option value="in_progress">En cours</option>
              <option value="completed">Terminée</option>
            </select>
            <select className="filter-select" value={sectorFilter} onChange={handleSectorFilterChange} aria-label="Filtrer par secteur">
              <option value="">Tous les secteurs</option>
              {sectors.map(function (sector) {
                return (
                  <option key={sector._id} value={sector._id}>
                    {sector.name}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {interventions.length === 0 && (
          <EmptyState text="Aucune intervention." />
        )}

        {interventions.length > 0 && (
          <div className="intervention-list">

            {interventions.map(function (intervention) {
              let siteName = "Site";
              let sectorName = "";

              if (intervention.site && intervention.site.name) {
                siteName = intervention.site.name;
              }

              if (intervention.sector && intervention.sector.name) {
                sectorName = " - " + intervention.sector.name;
              }

              return (
                <article className="intervention-card" key={intervention._id}>

                  <div>
                    <span className="reference">{intervention.reference}</span>
                    <h3>{intervention.title}</h3>
                    <p>{siteName}{sectorName}</p>
                  </div>

                  <div className="intervention-actions">
                    <StatusBadge status={intervention.status} />
                    <Link className="detail-button" to={"/client/interventions/" + intervention._id}>Voir les détails</Link>
                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>

      <Modal isOpen={showModal} onClose={closeModal} title="Créer une intervention">

        {error !== "" && (
          <div className="alert alert-error">{error}</div>
        )}

        <form className="standard-form" onSubmit={handleSubmit}>

          <label htmlFor="intervention-title">Titre</label>
          <input id="intervention-title" name="title" value={form.title} onChange={handleChange} />

          <label htmlFor="intervention-description">Description</label>
          <textarea id="intervention-description" name="description" rows="5" value={form.description} onChange={handleChange} />

          <label htmlFor="intervention-site">Site</label>
          <select id="intervention-site" name="siteId" value={form.siteId} onChange={handleChange}>
            <option value="">Sélectionner un site</option>
            {sites.map(function (site) {
              return (
                <option key={site._id} value={site._id}>
                  {site.name} - {site.address}
                </option>
              );
            })}
          </select>

          <button className="primary-button" type="submit" disabled={saving}>{submitText}</button>
          <button className="secondary-button" type="button" onClick={closeModal}>Annuler</button>

        </form>

      </Modal>

    </main>
  );
}
