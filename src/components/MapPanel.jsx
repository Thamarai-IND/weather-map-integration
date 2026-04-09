import { useEffect, useRef, useState } from "react";
import { loadGoogleMaps, reverseGeocode } from "../lib/googleMaps";

function MapPanel({ googleApiKey, onPlacePick, selectedPlace }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const geocoderRef = useRef(null);
  const [mapError, setMapError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      try {
        const maps = await loadGoogleMaps(googleApiKey);
        if (cancelled || !mapRef.current) {
          return;
        }

        const initialCenter = {
          lat: selectedPlace?.lat ?? 20.5937,
          lng: selectedPlace?.lon ?? 78.9629,
        };

        const map = new maps.Map(mapRef.current, {
          center: initialCenter,
          clickableIcons: true,
          disableDefaultUI: true,
          gestureHandling: "greedy",
          zoom: selectedPlace ? 6 : 3,
        });

        const marker = new maps.Marker({
          map,
          position: initialCenter,
        });

        const geocoder = new maps.Geocoder();

        map.addListener("click", async (event) => {
          const lat = event.latLng?.lat();
          const lng = event.latLng?.lng();

          if (lat === undefined || lng === undefined) {
            return;
          }

          marker.setPosition({ lat, lng });
          map.panTo({ lat, lng });

          try {
            const nextPlace = await reverseGeocode(geocoder, lat, lng);
            onPlacePick(nextPlace);
            setMapError("");
          } catch (error) {
            setMapError(error.message || "Unable to identify that map location.");
          }
        });

        mapInstanceRef.current = map;
        markerRef.current = marker;
        geocoderRef.current = geocoder;
        setMapError("");
      } catch (error) {
        setMapError(error.message || "Unable to load the Google Map.");
      }
    }

    initMap();

    return () => {
      cancelled = true;
    };
  }, [googleApiKey, onPlacePick]);

  useEffect(() => {
    if (!selectedPlace || !mapInstanceRef.current || !markerRef.current) {
      return;
    }

    const nextPosition = { lat: selectedPlace.lat, lng: selectedPlace.lon };
    markerRef.current.setPosition(nextPosition);
    mapInstanceRef.current.panTo(nextPosition);
    mapInstanceRef.current.setZoom(6);
  }, [selectedPlace]);

  return (
    <article className="panel map-panel">
      <div className="panel-heading">
        <div>
          <p className="panel-kicker">Interactive map</p>
          <h2>Tap any city or country on the map</h2>
        </div>
      </div>

      <div className="map-frame" ref={mapRef} />
      {mapError ? <p className="form-error">{mapError}</p> : null}
    </article>
  );
}

export default MapPanel;
