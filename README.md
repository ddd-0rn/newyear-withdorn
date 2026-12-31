# THE SECRET TEMPLE

Static HTML/CSS/JavaScript frontend hosted on GitHub Pages, with Firebase Cloud Functions and Cloud Firestore as the backend.

## Local frontend preview

Run a local static server from this folder (do not open the HTML file directly):

```powershell
python -m http.server 8000
```

Open http://localhost:8000.

## Backend status

See `BACKEND-SETUP.md` for the current Phase 1 setup, Firestore document schema, emulator instructions, and secret handling.

The former mock data file has been removed. Real greetings and secret codes must never be placed in frontend files.

## Important

- Do not deploy until the HMAC secret, Firestore records, App Check, and production security have been configured and tested.
- Instagram usernames are not identity verification. Give each person a unique, hard-to-guess secret code.
- Never commit `functions/.secret.local`, service-account files, private keys, or real greeting spreadsheets.
