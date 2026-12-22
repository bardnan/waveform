# Waveform

The FastAPI service at `api/main.py` exposes:

- `GET /api/generateTarget` for the target waves and the translate/stretch maxima (the minima are their negatives).
- `POST /api/submitScore` to submit the final average distance as a JSON number, for example:
  `12.34`.
