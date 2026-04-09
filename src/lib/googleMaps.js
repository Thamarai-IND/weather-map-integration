let googleMapsPromise;

export function loadGoogleMaps(apiKey) {
  if (!apiKey) {
    return Promise.reject(
      new Error("Add a Google Maps API key to load the interactive map."),
    );
  }

  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (googleMapsPromise) {
    return googleMapsPromise;
  }

  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=marker`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google.maps);
    script.onerror = () =>
      reject(new Error("Google Maps failed to load. Check the API key and enabled APIs."));

    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

export function reverseGeocode(geocoder, lat, lng) {
  return new Promise((resolve, reject) => {
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status !== "OK" || !results?.length) {
        reject(new Error("Unable to find a city or country for that map location."));
        return;
      }

      const components = results[0].address_components || [];
      const cityComponent =
        components.find((component) => component.types.includes("locality")) ||
        components.find((component) => component.types.includes("administrative_area_level_1")) ||
        components.find((component) => component.types.includes("postal_town"));
      const countryComponent = components.find((component) =>
        component.types.includes("country"),
      );

      const city = cityComponent?.long_name || "Selected place";
      const country = countryComponent?.long_name || "Unknown country";

      resolve({
        city,
        country,
        label: `${city}, ${country}`,
        lat,
        lon: lng,
      });
    });
  });
}
