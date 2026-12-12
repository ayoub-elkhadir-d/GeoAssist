import { useEffect, useState } from "react";
import PageHeader from "../../components/PageHeader";
import Loading from "../../components/Loading";
import EmptyState from "../../components/EmptyState";
import { getSectors } from "../../services/sectors.service";
import { getStatistics } from "../../services/statistics.service";

export default function StatisticsPage() {
  const [period, setPeriod] = useState("all");
  const [sector, setSector] = useState("");
  const [sectors, setSectors] = useState([]);
  const [sectorStats, setSectorStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStatistics(nextPeriod, nextSector) {
    setLoading(true);
    setError("");

    try {
      const filters = { period: nextPeriod };
      if (nextSector !== "") {
        filters.sector = nextSector;
      }

      const result = await getStatistics(filters);
      setSectorStats(Array.isArray(result?.sectors) ? result.sectors : []);
    } catch (requestError) {
      let message = "Impossible de charger les statistiques.";
      if (requestError.response?.data?.error) {
        message = requestError.response.data.error;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    async function loadPage() {
      try {
        const sectorList = await getSectors();
        setSectors(sectorList);
      } catch (requestError) {
        let message = "Impossible de charger les secteurs.";
        if (requestError.response?.data?.error) {
          message = requestError.response.data.error;
        }
        setError(message);
      }

      await loadStatistics("all", "");
    }

    loadPage();
  }, []);

  function handlePeriodChange(event) {
    const nextPeriod = event.target.value;
    setPeriod(nextPeriod);
    loadStatistics(nextPeriod, sector);
  }

  function handleSectorChange(event) {
    const nextSector = event.target.value;
    setSector(nextSector);
    loadStatistics(period, nextSector);
  }

  let totalInterventions = 0;
  let totalCompleted = 0;

  sectorStats.forEach(function (item) {
    totalInterventions = totalInterventions + item.total;
    totalCompleted = totalCompleted + item.completed;
  });

  if (loading && sectorStats.length === 0) {
    return <Loading />;
  }

  return (
    <main className="content-page">
      <PageHeader eyebrow="ESPACE CLIENT" title="Statistiques" />

      {error !== "" && <div className="alert alert-error">{error}</div>}

      <section className="panel">
        <div className="filter-bar statistics-filter">
          <div>
            <label htmlFor="statistics-period">Période</label>
            <select
              id="statistics-period"
              className="filter-select"
              value={period}
              onChange={handlePeriodChange}
            >
              <option value="all">Toute la période</option>
              <option value="week">7 derniers jours</option>
              <option value="month">30 derniers jours</option>
              <option value="year">12 derniers mois</option>
            </select>
          </div>

          <div>
            <label htmlFor="statistics-sector">Secteur</label>
            <select
              id="statistics-sector"
              className="filter-select"
              value={sector}
              onChange={handleSectorChange}
            >
              <option value="">Tous les secteurs</option>
              {sectors.map(function (item) {
                return (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </section>

      {loading && <p className="loading-state" role="status">Actualisation...</p>}

      {!loading && (
        <>
          <section className="stat-grid" aria-label="Statistiques générales">
            <article className="stat-card">
              <span>Total des interventions</span>
              <strong>{totalInterventions}</strong>
            </article>
            <article className="stat-card">
              <span>Interventions terminées</span>
              <strong>{totalCompleted}</strong>
            </article>
            <article className="stat-card">
              <span>Nombre de secteurs</span>
              <strong>{sectorStats.length}</strong>
            </article>
          </section>

          <section className="panel">
            <h2>Interventions par secteur</h2>
            {sectorStats.length === 0 && (
              <EmptyState text="Aucune intervention pour ces filtres." />
            )}
            {sectorStats.length > 0 && (
              <div className="sector-stat-list">
                {sectorStats.map(function (item) {
                  let averageText = "Non renseignée";
                  if (item.averageResolutionMinutes !== null) {
                    averageText =
                      item.averageResolutionMinutes + " minutes";
                  }

                  return (
                    <article className="sector-stat-row" key={item.sectorId}>
                      <div>
                        <strong>{item.name}</strong>
                        <p>
                          Total : {item.total} — Terminées : {item.completed}
                        </p>
                        <p>Délai moyen : {averageText}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
