# Weather App

I built a weather app. You type in a city, zip code, or coordinates and it shows you the current weather plus a forecast for the next few days. Everything you search gets saved so you can come back to it later. There’s also an option to export your saved searches as JSON or CSV.

Tech I used: React (Vite) for the frontend, Node and Express for the backend, MongoDB for storing the searches. Weather comes from WeatherAPI. I added a small YouTube section for location videos too – that part needs a YouTube API key if you want it to work.

---

**How to run it**

You need two terminals.

Terminal 1 – run the backend. Go into the backend folder, run `npm install`, then copy `.env.example` to `.env` and fill in your MongoDB link and Weather API key (and YouTube key if you’re using the videos). After that run `npm run dev`.

Terminal 2 – run the frontend. Go into the frontend folder, run `npm install`, then `npm run dev`.

Then open http://localhost:5173 in your browser. The backend is on port 5000. If your backend URL is different, put it in the frontend `.env` as `VITE_API_URL`.
