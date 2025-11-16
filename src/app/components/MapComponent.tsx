"use client";

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useEffect, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Red marker icon for sellers
const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Green marker icon for buyers
const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface FarmData {
  Farm_ID: string;
  Latitude: string;
  Longitude: string;
  Date: string;
  'Soil_Moisture (%)': string;
  'Soil_Temperature (°C)': string;
  Soil_Type: string;
  NDVI: string;
  Rainfall_mm: string;
  Crop_Recommended: string;
  Suitability: string;
  Comments?: string;
}

interface MapComponentProps {
  location?: string;
  farmData?: FarmData[];
}

export default function MapComponent({ location, farmData }: MapComponentProps) {
  const [coordinates, setCoordinates] = useState<[number, number]>([20.5937, 78.9629]); // Default to India center
  const [isLoading, setIsLoading] = useState(true);

  // Generate random seller locations with profile details
  const generateRandomSellers = (count: number, center: [number, number], radius: number = 0.1) => {
    const crops = ['Wheat', 'Rice', 'Maize', 'Sugarcane', 'Cotton', 'Soybean'];
    const sellers = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const distance = Math.random() * radius;
      const lat = center[0] + distance * Math.cos(angle);
      const lng = center[1] + distance * Math.sin(angle);
      const crop = crops[Math.floor(Math.random() * crops.length)];
      const price = Math.floor(Math.random() * 5000) + 1000; // Price between 1000-6000
      const contact = `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`;
      sellers.push({
        id: `seller-${i + 1}`,
        position: [lat, lng] as [number, number],
        name: `Seller ${i + 1}`,
        contact,
        selling: crop,
        price: `₹${price}/ton`,
      });
    }
    return sellers;
  };

  // Generate random buyer locations with profile details
  const generateRandomBuyers = (count: number, center: [number, number], radius: number = 0.1) => {
    const crops = ['Wheat', 'Rice', 'Maize', 'Sugarcane', 'Cotton', 'Soybean'];
    const buyers = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * 2 * Math.PI;
      const distance = Math.random() * radius;
      const lat = center[0] + distance * Math.cos(angle);
      const lng = center[1] + distance * Math.sin(angle);
      const crop = crops[Math.floor(Math.random() * crops.length)];
      const price = Math.floor(Math.random() * 5000) + 1000; // Price between 1000-6000
      const contact = `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`;
      buyers.push({
        id: `buyer-${i + 1}`,
        position: [lat, lng] as [number, number],
        name: `Buyer ${i + 1}`,
        contact,
        buying: crop,
        price: `₹${price}/ton`,
      });
    }
    return buyers;
  };

  const sellers = generateRandomSellers(5, coordinates); // 5 random sellers around the center
  const buyers = generateRandomBuyers(5, coordinates); // 5 random buyers around the center

  useEffect(() => {
    if (location) {
      setIsLoading(true);
      // Use Nominatim API to geocode the location
      fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&limit=1`)
        .then(response => response.json())
        .then(data => {
          if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);
            setCoordinates([lat, lon]);
          } else {
            // Fallback to default if geocoding fails
            console.warn('Location not found, using default coordinates');
          }
          setIsLoading(false);
        })
        .catch(error => {
          console.error('Error geocoding location:', error);
          setIsLoading(false);
        });
    } else {
      setIsLoading(false);
    }
  }, [location]);

  if (isLoading) {
    return (
      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <MapContainer
        key={location || 'default'} // Force re-render when location changes
        center={coordinates}
        zoom={location ? 10 : 5}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {location && (
          <Marker position={coordinates}>
            <Popup>
              {location}
            </Popup>
          </Marker>
        )}
        {/* Farm data markers */}
        {farmData && farmData.map((farm) => (
          <Marker
            key={farm.Farm_ID}
            position={[parseFloat(farm.Latitude), parseFloat(farm.Longitude)]}
            eventHandlers={{
              click: () => {
                // You can add custom click behavior here if needed
                console.log('Farm clicked:', farm.Farm_ID);
              },
            }}
          >
            <Popup>
              <div className="p-2 max-w-xs">
                <h3 className="font-bold text-lg mb-2">Farm ID: {farm.Farm_ID}</h3>
                <div className="space-y-1 text-sm">
                  <p><strong>Date:</strong> {farm.Date}</p>
                  <p><strong>Soil Moisture:</strong> {farm['Soil_Moisture (%)']}%</p>
                  <p><strong>Soil Temperature:</strong> {farm['Soil_Temperature (°C)']}°C</p>
                  <p><strong>Soil Type:</strong> {farm.Soil_Type}</p>
                  <p><strong>NDVI:</strong> {farm.NDVI}</p>
                  <p><strong>Rainfall:</strong> {farm.Rainfall_mm} mm</p>
                  <p><strong>Crop Recommended:</strong> {farm.Crop_Recommended}</p>
                  <p><strong>Suitability:</strong> <span className={farm.Suitability === 'Fit' ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>{farm.Suitability}</span></p>
                  {farm.Comments && (
                    <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded">
                      <strong>Comments:</strong> {farm.Comments}
                    </div>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
        {/* Random seller markers */}
        {sellers.map((seller) => (
          <Marker key={seller.id} position={seller.position} icon={redIcon}>
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-lg">{seller.name}</h3>
                <p><strong>Contact:</strong> {seller.contact}</p>
                <p><strong>Selling:</strong> {seller.selling}</p>
                <p><strong>Price:</strong> {seller.price}</p>
              </div>
            </Popup>
          </Marker>
        ))}
        {/* Random buyer markers */}
        {buyers.map((buyer) => (
          <Marker key={buyer.id} position={buyer.position} icon={greenIcon}>
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-lg">{buyer.name}</h3>
                <p><strong>Contact:</strong> {buyer.contact}</p>
                <p><strong>Buying:</strong> {buyer.buying}</p>
                <p><strong>Price:</strong> {buyer.price}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
