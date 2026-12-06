from datetime import datetime, timezone
from flask import Flask, jsonify, request
from flask_cors import CORS
import os, uuid

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": os.getenv("CORS_ORIGINS", "*").split(",")}})

# Deliberately disabled until the official portal's permitted route-search flow
# has been inspected and validated. Never infer availability from page reachability.
PORTAL_ADAPTER_ENABLED = os.getenv("PORTAL_ADAPTER_ENABLED", "false").lower() == "true"
RECENT_CHECKS = []

def now():
    return datetime.now(timezone.utc).isoformat()

@app.get('/api/health')
def health():
    return jsonify({"ok": True, "service": "sabarimala-q-tracker", "time": now()})

@app.get('/api/status')
def status():
    return jsonify({
        "monitoring_enabled": PORTAL_ADAPTER_ENABLED,
        "last_check_at": RECENT_CHECKS[0]["time"] if RECENT_CHECKS else None,
        "availability": {"available_count": None},
        "routes": {
            "ERUMELI": {"validated": False, "available": None, "last_checked": None},
            "PAMBA": {"validated": False, "available": None, "last_checked": None}
        },
        "recent_checks": RECENT_CHECKS[:50],
        "message": "Live portal adapter is not configured; no slot status is being claimed."
    })

@app.post('/api/test-monitoring')
def test_monitoring():
    payload = request.get_json(silent=True) or {}
    routes = payload.get('routes', ['ERUMELI', 'PAMBA'])
    checked_at = now()
    evidence_id = 'TEST-' + uuid.uuid4().hex[:10].upper()
    checks = []
    for route in routes:
        item = {
            "time": checked_at,
            "route": "Erumeli" if route == 'ERUMELI' else "Nilakkal – Pamba",
            "status": "NOT CONFIGURED",
            "detail": "Backend test ran, but official portal route adapter is disabled; availability was not queried."
        }
        checks.append(item)
        RECENT_CHECKS.insert(0, item)
    return jsonify({
        "overall": "PARTIAL",
        "checked_at": checked_at,
        "evidence_id": evidence_id,
        "checks": checks,
        "message": "Backend test endpoint responded. Portal connectivity and route availability were NOT verified because the official portal adapter is not configured."
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.getenv('PORT', '5000')))
