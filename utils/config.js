// ── Central API Configuration ─────────────────────────────────────────────────
// Automatically uses the same hostname the browser connected from.
// - localhost:5173  → API calls go to  localhost:8000
// - 192.168.157.32:5173 → API calls go to 192.168.157.32:8000
// Run backend with:  python manage.py runserver 0.0.0.0:8000

export const SERVER_IP = window.location.hostname;
export const API_BASE  = `http://${SERVER_IP}:8000`;
