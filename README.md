# Feliz Cumple — Weather Dashboard

This repository contains a simple Weather Dashboard web app that fetches weather data from the free Open-Meteo API (no API key required).

App features
- Search for a city name (uses Open-Meteo geocoding)
- Shows current temperature and conditions
- Shows a 7-day forecast (min/max temps and weather description)

How to run
1. Clone the repository:

   git clone https://github.com/albersontavarez-source/feliz-cumple-maria-paula-garrido-garcia.git
   cd feliz-cumple-maria-paula-garrido-garcia

2. Serve files with a simple HTTP server (recommended):

   # Python 3
   python -m http.server 8000

   Then open http://localhost:8000 in your browser and open index.html.

Notes
- This project uses the Open-Meteo APIs (https://open-meteo.com/): geocoding and forecast endpoints.
- No API key is required.
