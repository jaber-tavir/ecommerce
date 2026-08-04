
import { useEffect } from 'react';

export default function Map() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src =
      'https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&libraries=places';
    script.async = true;
    script.onload = initMap;
    document.body.appendChild(script);
  }, []);

  function initMap() {
    const map = new window.google.maps.Map(
      document.getElementById('map'),
      {
        center: { lat: 51.5074, lng: -0.1278 },
        zoom: 10,
      }
    );
  }

  return <div id="map" className="w-full h-[400px]" />;
}
