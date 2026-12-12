import SiteCard from "../components/SiteCard"

function SiteList({sites, startEditing, showDetails}) {
  return (
    <div className="site-list">
      {sites.map(function (site) {
        let coordinates = null;

        if (site.location && site.location.coordinates) {
          coordinates = site.location.coordinates;
        }

        return (
          <SiteCard
            key={site._id}
            site={site}
            coordinates={coordinates}
            startEditing={startEditing}
            showDetails={showDetails}
          />
        );
      })}
    </div>
  )
}

export default SiteList