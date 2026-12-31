# THE SECRET TEMPLE — Backend Phase 1

This phase replaces the public mock-data lookup with a callable Cloud Function.
The existing visual design and animation files are intentionally unchanged.

## Firestore document format

Create one document in `greetings` per person. The document ID can be any random ID.
Required fields:

- `username`: display username (without @)
- `usernameNormalized`: lowercase normalized username (without @)
- `secretCodeVerifier`: HMAC-SHA256 hex digest of `usernameNormalized + newline + normalized secret code`, using `SECRET_CODE_HMAC_KEY`
- `greeting`: the full greeting text
- `isActive`: boolean
- `openCount`: number (start at 0)
- `firstOpenedAt`: null initially
- `lastOpenedAt`: null initially

Do not put plaintext secret codes in Firestore, logs, frontend files, or Git.

## Local secret for emulator

From the project root, generate a random key:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Create `functions/.secret.local` (do not commit it) containing:

```text
SECRET_CODE_HMAC_KEY=PASTE_THE_GENERATED_RANDOM_VALUE_HERE
```

For production, set the secret with Firebase Secret Manager after billing/deployment has been reviewed:

```powershell
firebase.cmd functions:secrets:set SECRET_CODE_HMAC_KEY
```

Do not deploy yet.

## Local emulator

Install dependencies if needed:

```powershell
cd functions
npm install
cd ..
firebase.cmd emulators:start --only auth,firestore,functions
```

For emulator testing only, set `USE_EMULATOR = true` in `js/auth.js`. For the hosted function, leave it `false`.

## Function endpoint

`verifyAndGetGreeting` accepts callable protocol data: `{data:{username, code, requestId}}`.
It returns only `{ok, username, greeting}` for the matching active record. Failed checks return `{ok:false}`.

Rate limiting is currently per normalized username (10 attempts per 15 minutes). App Check is not enforced in this first local-development phase; enable and enforce it before public launch. This basic rate limit is not a substitute for App Check or broader abuse monitoring.
