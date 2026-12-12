
import "leaflet/dist/leaflet.css";

import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";

const defaultCenter = [34.0209, -6.8498];


// Detect map clicks
function MapClickHandler({ onLocationChange, interactive }) {
  useMapEvents({
    click: function (event) {
      if (interactive && onLocationChange) {
        const latitude = event.latlng.lat;
        const longitude = event.latlng.lng;

        onLocationChange(latitude, longitude);
      }
    }
  });

  return null;
}


// Convert coordinates for Leaflet
function getPosition(location) {
  if (!location) {
    return null;
  }

  if (location.coordinates && location.coordinates.length === 2) {
    return [location.coordinates[1], location.coordinates[0]];
  }

  if (Array.isArray(location) && location.length === 2) {
    return [location[1], location[0]];
  }

  return null;
}


// Main Map Component
export default function MapView({
  location,
  onLocationChange,
  interactive = true,
  markers = [],
  center,
  zoom = 13,
  height = 300
}) {
  const selectedPosition = getPosition(location);

  let mapCenter = defaultCenter;

  if (center) {
    mapCenter = center;
  } else if (selectedPosition) {
    mapCenter = selectedPosition;
  }

  return (
    <div className="map-view" style={{ height: height }}>
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* <ChangeView center={mapCenter} zoom={zoom} /> */}

        <MapClickHandler
          interactive={interactive}
          onLocationChange={onLocationChange}
        />

        {/* Selected location */}
        {selectedPosition && (
          <Marker position={selectedPosition} />
        )}

        {/* Other markers */}
        {markers.map(function (item) {
          const markerPosition = getPosition(item.location);

          if (!markerPosition) {
            return null;
          }

          return (
            <Marker
              key={item.id}
              position={markerPosition}
              eventHandlers={{
                click: function () {
                  if (item.onClick) {
                    item.onClick(item);
                  }
                }
              }}
            />
          );
        })}
      </MapContainer>
    </div>
  );
}