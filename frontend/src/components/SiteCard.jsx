import { MapPin, Move3d, Pencil } from "lucide-react";

function SiteCard({ site, coordinates, startEditing, showDetails }) {
  function openDetails() {
    showDetails(site);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDetails();
    }
  }

  return (
    <article className="site-card" key={site._id} role="button" tabIndex={0} onClick={openDetails} onKeyDown={handleKeyDown} >
        <div>
          <h3>{site.name}</h3>
          <p> <MapPin size={15} /> {site.address}</p>
          {coordinates !== null && (
            <small> <Move3d size={15} />  {coordinates[1]}, {coordinates[0]}</small>
          )}
        </div>
        <button
          type="button"
          className="secondary-button"
          onClick={function (event) {
            event.stopPropagation();
            startEditing(site);
          }}
        >
          <Pencil size={15} /> Modifier
        </button>
      </article>
  )
}

export default SiteCard