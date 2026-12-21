# NPC Mobile (Expo / React Native)

Native iOS & Android app for **NPC** inside the monorepo, sharing the same FastAPI backend (`../backend`) and API contract (`../openapi.json`).

## Run on Your iPhone for Free (Expo Go)

1. Install dependencies:
   ```bash
   cd mobile
   npm install
   ```
2. (Optional) Match packages to the Expo Go version installed on your phone:
   ```bash
   npx expo install --fix
   ```
3. Start the dev server:
   ```bash
   npx expo start
   ```
4. Install **Expo Go** from the App Store on your iPhone and scan the QR code!

## Modes: Demo vs. Live Backend

Copy `.env.example` to `.env`:
- **Demo Mode (default):** `EXPO_PUBLIC_USE_MOCK=true` — works offline on your phone right away with sample quests, rewards, journal, and stats.
- **Live Backend:** `EXPO_PUBLIC_USE_MOCK=false` and set `EXPO_PUBLIC_API_BASE_URL=http://<YOUR_MAC_LAN_IP>:8000` (or your deployed HTTPS URL).

## Build a Free Android APK (EAS Build)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
(Requires a free Expo account, no Android Studio needed.)
