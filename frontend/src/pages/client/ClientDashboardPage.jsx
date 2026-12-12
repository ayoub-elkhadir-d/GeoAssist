
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSites } from "../../services/sites.service";
import { getInterventions } from "../../services/interventions.service";
import PageHeader from "../../components/PageHeader";
import StatusBadge from "../../components/StatusBadge";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";

export default function ClientDashboardPage() {
  const [sites, setSites] = useState([]);
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(function () {
    async function loadDashboard() {
      try {
        const siteList = await getSites();
        const interventionList = await getInterventions();

        setSites(siteList);
        setInterventions(interventionList);
      } catch (requestError) {
        let message = "Impossible de charger le tableau de bord.";

        if (
          requestError.response &&
          requestError.response.data &&
          requestError.response.data.error
        ) {
          message = requestError.response.data.error;
        }
        setError(message);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  let openCount = 0;
  let activeCount = 0;

  for (let i = 0; i < interventions.length; i++) {
    if (interventions[i].status === "open") {
      openCount++;
    }

    if (
      interventions[i].status === "assigned" ||
      interventions[i].status === "in_progress"
    ) {
      activeCount++;
    }
  }

  if (loading) {
    return <Loading />;
  }

  return (
    <main className="content-page">

      <PageHeader eyebrow="ESPACE CLIENT" title="Tableau de bord">
        <Link className="primary-button compact-button" to="/client/interventions">
          Nouvelle intervention
        </Link>
      </PageHeader>

      {error !== "" && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <section className="stat-grid" aria-label="Résumé">

        <article className="stat-card">
          <span>Sites enregistrés</span>
          <strong>{sites.length}</strong>
        </article>

        <article className="stat-card">
          <span>Interventions ouvertes</span>
          <strong>{openCount}</strong>
        </article>

        <article className="stat-card">
          <span>Interventions actives</span>
          <strong>{activeCount}</strong>
        </article>

      </section>

      <section className="panel">

        <div className="panel-heading">
          <h2>Dernières interventions</h2>
          <Link to="/client/interventions">Voir tout</Link>
        </div>

        {interventions.length === 0 && (
          <EmptyState text="Aucune intervention pour le moment." />
        )}

        {interventions.length > 0 && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Titre</th>
                  <th>Statut</th>
                </tr>
              </thead>

              <tbody>
                {interventions.slice(0, 5).map(function (item) {
                  return (
                    <tr key={item._id}>
                      <td>{item.reference}</td>

                      <td>
                        <Link to={"/client/interventions/" + item._id}>
                          {item.title}
                        </Link>
                      </td>

                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </section>

    </main>
  );
}
