# Sabarimala Virtual-Q Tracker (Android project)

Traditional black/gold/saffron React + Capacitor Android app shell for January 2027, configured for Erumeli and Nilakkal–Pamba and a group size of 14.

## Important live-monitoring limitation

This project does **not** claim live availability. The backend's official portal adapter is intentionally disabled (`PORTAL_ADAPTER_ENABLED=false`). Before enabling it, inspect and validate the official portal's allowed route-search flow, response fields, rate limits and any anti-bot/CAPTCHA requirements. Do not automate login, OTP, CAPTCHA, payment or final booking. The app marks route results as unverified until the adapter returns validated data.

The Test Monitoring screen distinguishes backend reachability from actual portal and route validation. A successful backend test is not proof of slot availability.

## Run locally

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

For a local Android emulator, set `VITE_API_BASE_URL` to `http://10.0.2.2:5000` in `frontend/.env` before building. For a physical phone, use the backend's reachable HTTPS URL. Do not ship a public app pointing at localhost.

## Build APK

Requires Node 22, Java 21, Android SDK and Gradle (Android Studio installs these).

```bash
cd frontend
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

In Android Studio, build via **Build > Build Bundle(s) / APK(s) > Build APK(s)**. Or run `cd android && ./gradlew assembleDebug`.

A GitHub Actions workflow is included at `.github/workflows/build-android.yml`; push this project to a GitHub repository and run the workflow to produce a downloadable debug APK artifact.

## Configuration

- `VITE_API_BASE_URL`: backend base URL used by the app.
- `CORS_ORIGINS`: comma-separated allowed frontend origins.
- `PORTAL_ADAPTER_ENABLED`: leave false until portal integration is verified and implemented.

## Booking safety

The app only assists with availability checks and opens the official booking portal. Booking, identity details, OTP/CAPTCHA and final confirmation remain with the user. Verify current official group-size/account limits directly on the portal.
