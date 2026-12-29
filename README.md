# SmartClinic OOPS

A student project for patient-record workflows, including a React/Vite dashboard, an Express API, and a C++ console edition.

> **Educational prototype:** do not use this software with real patient data or in clinical care. The current application uses local file storage and demo authentication; it has not been reviewed for production security or medical use.

## Web app

Requirements: Node.js and npm. Open two terminals from the repository root.

```powershell
cd backend
npm ci
node server.js
```

```powershell
cd frontend
npm ci
npm run dev
```

Open the local Vite address printed by the frontend. The API listens on `http://localhost:3001`.

## C++ console edition

The source is in `src/`. Build `src/main.cpp` with a C++17 compiler, for example `g++ -std=c++17 src/main.cpp -o SmartClinic`. Run from the repository root so local data paths resolve as expected.

## Repository contents

- `frontend/` — React interface and Vite configuration.
- `backend/` — Express API routes, services, and flat-file parser.
- `src/` — C++ console implementation.
- `data/` — non-personal drug-reference text files. Patient records, backups, and logs are excluded.

Do not commit `.env` files, generated builds, or any real patient information.

