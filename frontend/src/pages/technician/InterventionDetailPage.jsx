import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MapPin } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import Loading from "../../components/Loading";
import ConfirmationModal from "../../components/ConfirmationModal";
import { addInterventionNote, getIntervention, updateInterventionStatus } from "../../services/interventions.service";

export default function TechnicianInterventionDetailPage() {
  const params = useParams();
  const id = params.id;

  const [intervention, setIntervention] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(function () {
    async function loadIntervention() {
      try {
        const result = await getIntervention(id);
        setIntervention(result);
      } catch (requestError) {
        let message = "Impossible de charger l'intervention.";
        if (requestError.response?.data?.error) {
          message = requestError.response.data.error;
        }
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadIntervention();
  }, [id]);

  async function handleStatusUpdate() {
    if (confirmStatus === "") {
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const updated = await updateInterventionStatus(id, confirmStatus);
      setIntervention(updated);
      setConfirmStatus("");

      if (confirmStatus === "in_progress") {
        setSuccess("La mission est maintenant en cours.");
      } else {
        setSuccess("La mission est terminée.");
      }
    } catch (requestError) {
      let message = "Impossible de modifier le statut.";
      if (requestError.response?.data?.error) {
        message = requestError.response.data.error;
      }
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAddNote(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (noteText.trim() === "") {
      setError("Le texte de la note est obligatoire.");
      return;
    }

    setSaving(true);

    try {
      const note = await addInterventionNote(id, noteText.trim());
      const oldNotes = intervention.notes || [];
      const updated = Object.assign({}, intervention, {
        notes: oldNotes.concat(note),
      });
      setIntervention(updated);
      setNoteText("");
      setSuccess("Note ajoutée.");
    } catch (requestError) {
      let message = "Impossible d'ajouter la note.";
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

  if (intervention === null) {
    return (
      <main className="content-page">
        {error !== "" && <div className="alert alert-error">{error}</div>}
        <Link to="/technician/missions">Retour aux missions</Link>
      </main>
    );
  }

  let siteName = "-";
  let sectorName = "-";
  let coordinates = null;
  let history = [];
  let notes = [];

  if (intervention.site?.name) {
    siteName = intervention.site.name;
  }
  if (intervention.sector?.name) {
    sectorName = intervention.sector.name;
  }
  if (intervention.location?.coordinates) {
    coordinates = intervention.location.coordinates;
  }
  if (Array.isArray(intervention.history)) {
    history = intervention.history;
  }
  if (Array.isArray(intervention.notes)) {
    notes = intervention.notes;
  }

  return (
    <main className="content-page">
      <Link className="back-link" to="/technician/missions">
        Retour aux missions
      </Link>

      <PageHeader eyebrow={intervention.reference} title={intervention.title}>
        <StatusBadge status={intervention.status} />
      </PageHeader>

      {error !== "" && <div className="alert alert-error">{error}</div>}
      {success !== "" && <div className="alert alert-success">{success}</div>}

      <div className="detail-grid">
        <section className="panel">
          <h2>Description</h2>
          <p>{intervention.description}</p>
          <dl className="detail-list">
            <div>
              <dt>Site</dt>
              <dd>{siteName}</dd>
            </div>
            <div>
              <dt>Secteur</dt>
              <dd>{sectorName}</dd>
            </div>
          </dl>
          {coordinates !== null && (
            <p className="coordinates">
              <MapPin size={14} />
              Coordonnées : {coordinates[1]}, {coordinates[0]}
            </p>
          )}
        </section>

        <section className="panel">
          <h2>Actions</h2>
          {intervention.status === "assigned" && (
            <button
              type="button"
              className="primary-button"
              onClick={function () {
                setConfirmStatus("in_progress");
              }}
            >
              Démarrer l'intervention
            </button>
          )}
          {intervention.status === "in_progress" && (
            <button
              type="button"
              className="primary-button"
              onClick={function () {
                setConfirmStatus("completed");
              }}
            >
              Terminer l'intervention
            </button>
          )}
          {intervention.status === "completed" && (
            <p className="empty-state">Cette intervention est terminée.</p>
          )}
        </section>
      </div>

      <section className="panel notes-panel">
        <h2>Historique</h2>
        {history.length === 0 && <p className="empty-state">Aucun historique.</p>}
        {history.length > 0 && (
          <div className="timeline">
            {history.map(function (item, index) {
              return (
                <div className="timeline-item" key={index}>
                  <StatusBadge status={item.status} />
                  {item.timestamp && (
                    <time>{new Date(item.timestamp).toLocaleString("fr-FR")}</time>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {intervention.status !== "completed" && (
        <section className="panel notes-panel">
          <h2>Notes</h2>
          <form className="standard-form note-form" onSubmit={handleAddNote}>
            <label htmlFor="technician-note">Ajouter une note</label>
            <textarea
              id="technician-note"
              rows="3"
              maxLength="1000"
              value={noteText}
              onChange={function (event) {
                setNoteText(event.target.value);
              }}
            />
            <small className="character-count">{noteText.length}/1000</small>
            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? "Ajout..." : "Ajouter"}
            </button>
          </form>
        </section>
      )}

      {notes.length > 0 && (
        <section className="panel notes-panel">
          <h2>Notes enregistrées</h2>
          <div className="notes-list">
            {notes.map(function (note, index) {
              return (
                <article className="note-card" key={index}>
                  <p>{note.text}</p>
                  {note.timestamp && (
                    <time>{new Date(note.timestamp).toLocaleString("fr-FR")}</time>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      <ConfirmationModal
        isOpen={confirmStatus !== ""}
        onClose={function () {
          setConfirmStatus("");
        }}
        onConfirm={handleStatusUpdate}
        confirming={saving}
        title="Modifier le statut"
        message={
          confirmStatus === "completed"
            ? "Voulez-vous marquer cette intervention comme terminée ?"
            : "Voulez-vous démarrer cette intervention ?"
        }
        confirmText={
          confirmStatus === "completed"
            ? "Terminer"
            : "Démarrer"
        }
      />
    </main>
  );
}
