import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";
import { getInterventions } from "../../services/interventions.service";

export default function MissionsPage() {
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(function () {
    async function loadMissions() {
      try {
        const result = await getInterventions();
        setInterventions(result);
      } catch (requestError) {
        let message = "Impossible de charger vos missions.";
        if (requestError.response?.data?.error) {
          message = requestError.response.data.error;
        }
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadMissions();
  }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <main className="content-page">
      <PageHeader eyebrow="ESPACE TECHNICIEN" title="Mes missions" />

      {error !== "" && <div className="alert alert-error">{error}</div>}

      {interventions.filter(function (item) {
        return item.status !== "completed";
      }).length === 0 && (
        <EmptyState text="Aucune intervention assignée." />
      )}

      {interventions.filter(function (item) {
        return item.status !== "completed";
      }).length > 0 && (
        <section className="panel">
          <div className="intervention-list">
            {interventions.filter(function (item) {
              return item.status !== "completed";
            }).map(function (intervention) {
              let siteName = "Site";
              if (intervention.site?.name) {
                siteName = intervention.site.name;
              }

              return (
                <article className="intervention-card" key={intervention._id}>
                  <div>
                    <span className="reference">{intervention.reference}</span>
                    <h3>{intervention.title}</h3>
                    <p>{siteName}</p>
                  </div>
                  <div className="intervention-actions">
                    <StatusBadge status={intervention.status} />
                    <Link
                      className="detail-button"
                      to={"/technician/interventions/" + intervention._id}
                    >
                      Voir les détails
                    </Link>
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
