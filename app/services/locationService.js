import * as Location from 'expo-location';

export const getCurrentLocation = async () => {
  try {
    const { status } = await Location.getForegroundPermissionsAsync();

    if (status !== 'granted') {
      const requestResult = await Location.requestForegroundPermissionsAsync();
      if (requestResult.status !== 'granted') {
        return {
          success: false,
          error: 'Location permission denied. Please enable in Settings.',
        };
      }
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
      timeout: 15000,
    });

    return {
      success: true,
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.error('Location error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get location',
    };
  }
};

// Search hospitals near given coordinates using OSM Nominatim
export const searchNearbyHospitals = async (latitude, longitude, radiusKm = 50) => {
  if (!latitude || !longitude) {
    return { success: false, error: 'Invalid coordinates', hospitals: [] };
  }

  try {
    console.log('Searching hospitals near:', latitude, longitude, `within ${radiusKm}km`);

    // Search hospitals and clinics with proper Nominatim API
    const searches = [
      { q: 'hospital', limit: 30 },
      { q: 'clinic', limit: 20 },
      { q: 'medical centre', limit: 15 },
    ];

    let allPlaces = [];

    for (const search of searches) {
      // Use viewbox to constrain search around the location
      const delta = radiusKm / 111; // Rough conversion to degrees
      const viewbox = `${longitude - delta},${latitude + delta},${longitude + delta},${latitude - delta}`;

      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(search.q)}&viewbox=${viewbox}&bounded=1&limit=${search.limit}`;

      const response = await fetch(url, {
        headers: { 'User-Agent': 'DermalynxAI/1.0' },
      });

      if (response.ok) {
        const results = await response.json();
        allPlaces = allPlaces.concat(results.map(p => ({ ...p, _type: search.q })));
      }
    }

    // Transform to our format with real coordinates
    const hospitals = allPlaces.map((place, index) => {
      const parsedLat = parseFloat(place.lat);
      const parsedLon = parseFloat(place.lon);
      console.log(`Hospital: ${place.name}, lat: ${parsedLat}, lon: ${parsedLon}, display: ${place.display_name}`);
      return {
        id: place.place_id || `hospital-${index}`,
        name: place.name || 'Medical Facility',
        address: place.display_name || 'Address not available',
        latitude: parsedLat || latitude,
        longitude: parsedLon || longitude,
        distance: calculateDistance(latitude, longitude, parsedLat, parsedLon),
        rating: null,
        phone: null,
        type: place._type || 'hospital',
      };
    });

    // Remove duplicates by name, sort by distance
    const uniqueHospitals = hospitals
      .filter((v, i, a) => a.findIndex(t => t.name === v.name) === i)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 30);

    console.log('Unique hospitals:', uniqueHospitals.length);
    if (uniqueHospitals.length > 0) {
      console.log('First hospital coords:', uniqueHospitals[0].latitude, uniqueHospitals[0].longitude);
    }

    return {
      success: true,
      hospitals: uniqueHospitals,
    };
  } catch (error) {
    console.error('Hospital search error:', error.message);
    return {
      success: false,
      error: error.message,
      hospitals: [],
    };
  }
};

// Geocode an address to get coordinates
export const geocodeAddress = async (address) => {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`;

    const response = await fetch(url, {
      headers: { 'User-Agent': 'DermalynxAI/1.0' },
    });

    if (response.ok) {
      const results = await response.json();
      if (results.length > 0) {
        return {
          success: true,
          latitude: parseFloat(results[0].lat),
          longitude: parseFloat(results[0].lon),
          displayName: results[0].display_name,
        };
      }
    }

    return { success: false, error: 'Address not found' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
};

const toRad = (degrees) => degrees * (Math.PI / 180);
