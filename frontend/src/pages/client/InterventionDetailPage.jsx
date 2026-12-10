
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { addInterventionNote, getIntervention } from "../../services/interventions.service";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";

export default function InterventionDetailPage() {
  const params = useParams();
  const id = params.id;

  const [intervention, setIntervention] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function upNote(newNote) {
    let oldNotes = [];

    if (Array.isArray(intervention.notes)) {
      oldNotes = intervention.notes;
    }
    const newNotes = oldNotes.concat(newNote);
    const updatedIntervention = Object.assign({}, intervention, { notes: newNotes });

    setIntervention(updatedIntervention);
    setNoteText("");
    setSuccess("Note ajoutée.");
  }
  useEffect(function () {
    async function loadIntervention() {
      try {
        const result = await getIntervention(id);
        setIntervention(result);
      } catch (requestError) {
        let message = "Impossible de charger l'intervention.";

        if (requestError.response?.data?.error){
          message = requestError.response.data.error;
        }

        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadIntervention();
  }, [id]);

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
      upNote(note);
    } catch (requestError) {
      let message = "Impossible d'ajouter la note.";

       if (requestError.response?.data?.error){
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
        <Link to="/client/interventions">Retour aux interventions</Link>
      </main>
    );
  }

  let siteName = "-";
  let sectorName = "-";
  let technicianName = "Non assignée";
 let coordinates = null;

 
  if (intervention.site && intervention.site.name) {
    siteName = intervention.site.name;
  }

  if (intervention.sector && intervention.sector.name) {
    sectorName = intervention.sector.name;
  }

  if (intervention.assignedTo && intervention.assignedTo.name) {
    technicianName = intervention.assignedTo.name;
  }

  if (intervention.location && intervention.location.coordinates) {
    coordinates = intervention.location.coordinates;
  }

  let history = [];
  let notes = [];

  if (Array.isArray(intervention.history)) {
    history = intervention.history;
  }

  if (Array.isArray(intervention.notes)) {
    notes = intervention.notes;
  }

  let buttonText = "Ajouter";

  if (saving) {
    buttonText = "Ajout...";
  }

  return (
    <main className="content-page">

      <Link className="back-link" to="/client/interventions">
        Retour aux interventions
      </Link>

      <PageHeader eyebrow={intervention.reference} title={intervention.title}>
        <StatusBadge status={intervention.status} />
      </PageHeader>

      {error !== "" && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {success !== "" && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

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

            <div>
              <dt>Technicien</dt>
              <dd>{technicianName}</dd>
            </div>
          </dl>

          {coordinates !== null && (
            <p className="coordinates">
              Coordonnées : {coordinates[1]}, {coordinates[0]}
            </p>
          )}
        </section>

        <section className="panel">
          <h2>Historique</h2>

          {history.length > 0 && (
            <div className="timeline">
              {history.map(function (item, index) {
                return (
                  <div className="timeline-item" key={index}>
                    <StatusBadge status={item.status} />

                    {item.timestamp && (
                      <time>
                        {new Date(item.timestamp).toLocaleString("fr-FR")}
                      </time>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {history.length === 0 && (
            <EmptyState text="Aucun historique." />
          )}
        </section>

      </div>

      <section className="panel notes-panel">
        <h2>Notes</h2>

        {intervention.status !== "completed" && (
          <form className="standard-form note-form" onSubmit={handleAddNote}>
            <label htmlFor="note-text">Ajouter une note</label>

           <textarea id="note-text" rows="3" maxLength="1000" value={noteText} onChange={function (event) { setNoteText(event.target.value); }}
            />
           <small className="character-count">{noteText.length}/1000</small>

            <button className="primary-button" type="submit" disabled={saving}>
              {buttonText}
            </button>
          </form>
        )}

        {notes.length > 0 && (
          <div className="notes-list">
            {notes.map(function (note, index) {
              return (
                <article className="note-card" key={index}>
                  <p>{note.text}</p>

                  {note.timestamp && (
                    <time>
                      {new Date(note.timestamp).toLocaleString("fr-FR")}
                    </time>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {notes.length === 0 && (
          <EmptyState text="Aucune note." />
        )}

      </section>

    </main>
  );
}
