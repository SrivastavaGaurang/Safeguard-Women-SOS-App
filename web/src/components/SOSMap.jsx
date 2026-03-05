import React, { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';

const MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export default function SOSMap({ location }) {
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const [loaded, setLoaded] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loader = new Loader({ apiKey: MAPS_KEY, version: 'weekly', libraries: ['marker'] });
        loader.load().then(() => setLoaded(true)).catch(() => setError('Map failed to load. Check API key.'));
    }, []);

    useEffect(() => {
        if (!loaded || !mapRef.current) return;
        if (!mapInstanceRef.current) {
            mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
                center: { lat: location?.latitude || 20.5937, lng: location?.longitude || 78.9629 },
                zoom: 15,
                mapTypeId: 'roadmap',
                styles: [
                    { elementType: 'geometry', stylers: [{ color: '#212121' }] },
                    { elementType: 'labels.text.stroke', stylers: [{ color: '#212121' }] },
                    { elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
                    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#373737' }] },
                    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#000000' }] },
                ],
            });
        }

        if (!location?.latitude) return;

        const pos = { lat: location.latitude, lng: location.longitude };
        mapInstanceRef.current.panTo(pos);

        if (markerRef.current) {
            markerRef.current.setPosition(pos);
        } else {
            markerRef.current = new window.google.maps.Marker({
                position: pos,
                map: mapInstanceRef.current,
                title: '🚨 SOS Location',
                icon: {
                    path: window.google.maps.SymbolPath.CIRCLE,
                    scale: 12,
                    fillColor: '#D32F2F',
                    fillOpacity: 1,
                    strokeColor: '#FF5252',
                    strokeWeight: 3,
                },
            });
        }
    }, [loaded, location]);

    if (error) return <div className="text-red-400 text-sm p-4">{error}</div>;
    if (!loaded) return <div className="flex items-center justify-center h-full text-gray-400">Loading map…</div>;

    return <div ref={mapRef} className="w-full h-full rounded-xl" style={{ minHeight: '380px' }} />;
}
