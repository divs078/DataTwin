# Data Twin

**Data Twin** is a privacy-preserving behavioral analysis tool that builds a model of your digital self from your own data exports — no third-party tracking required.

You upload your **Google Takeout** activity (search/YouTube history) and/or **TikTok data export**, and the app analyzes them to reveal how algorithms see you. It classifies your content history by topic, computes behavioral metrics across platforms, and assigns you one of eight **persona archetypes** (e.g. *The Deep Diver*, *The Scholar*, *The Trend Chaser*) using a k-means clustering model.

## What it surfaces

- Topic distribution and top interests per platform
- Behavioral signals: curiosity, stability, attention fragmentation, algorithmic drift, commercial intent, rabbit-hole depth
- A cross-platform "profilability score" — how predictable and easy to profile your behavior is
- Turning points where your interests shifted

## Stack

- **Backend:** FastAPI + BART-large-MNLI (zero-shot topic classification)
- **Frontend:** React + Vite + Tailwind

## Running locally

**Backend**
```bash
cd backend
source ../venv/bin/activate
uvicorn main:app --port 8000
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and the API at `http://localhost:8000`.  
API docs are available at `http://localhost:8000/docs`.

## Hosting the backend

The live site at [data-twin.vercel.app](https://data-twin.vercel.app) is a demo: it has no backend, so it only shows the sample report. To turn on uploads:

1. Host the backend on a service that can run Python and hold a 1.5 GB model in memory. Install `requirements.txt`, then from `backend/` run:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port $PORT
   ```
2. In Vercel, set `VITE_API_URL` to the backend's `https://` address and redeploy. The demo notice is replaced by the upload option.

The backend already accepts requests from the live site and from localhost. To allow other addresses, set `ALLOWED_ORIGINS` to a comma-separated list, which replaces the defaults.

Uploads then leave the visitor's computer and go to your server, so serve it over HTTPS.

## Demo mode

No data export? Set `?synthetic=true` on the `/analyze` endpoint (or toggle it in the UI) to run on built-in sample data.
