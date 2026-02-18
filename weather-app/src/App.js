import React, { useState } from 'react';
import './App.css';
import axios from 'axios';
import { Cloud, History, Waves, MapPin, Wind, Thermometer } from 'lucide-react';

function App() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFetch = async () => {
    if (!city) return;
    setLoading(true);
    setError('');
    
    try {
      // Internal logic: Coordinate lookup 
      const geo = await axios.get(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
      
      if (!geo.data.results) throw new Error("Location not found");
      const { latitude, longitude, name, country } = geo.data.results[0];

      // Internal logic: Weather retrieval via HTTP GET 
      const weather = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
        params: { latitude, longitude, current_weather: true }
      });

      setWeatherData({
        location: `${name}, ${country}`,
        temp: Math.round(weather.data.current_weather.temperature),
        wind: weather.data.current_weather.windspeed,
        code: weather.data.current_weather.weathercode
      });
    } catch (err) {
      setError("Unable to retrieve data for this location.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-wrapper">
      <div className="glass-card">
        <h1 className="title">KodNest Weather Portal</h1>
        
        <input 
          type="text" 
          className="search-input" 
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleFetch()}
        />

        <div className="button-group">
          <button className="action-btn" onClick={handleFetch}>
            <Cloud size={18} /> <br/> Current
          </button>
          <button className="action-btn" onClick={handleFetch}>
            <History size={18} /> <br/> Historical
          </button>
          <button className="action-btn" onClick={handleFetch}>
            <Waves size={18} /> <br/> Marine
          </button>
        </div>

        {loading && <div className="spinner">Connecting to Server...</div>}

        {weatherData && !loading && (
          <div className="weather-display">
            <div className="location-info">
              <MapPin size={18} /> {weatherData.location}
            </div>
            <div className="temp-main">{weatherData.temp}°</div>
            <div className="details-grid">
              <div className="detail-item"><Wind size={14}/> {weatherData.wind} km/h</div>
              <div className="detail-item"><Thermometer size={14}/> Index: {weatherData.code}</div>
            </div>
          </div>
        )}

        {error && <p className="error-msg">{error}</p>}

      </div>
    </div>
  );
}

export default App;