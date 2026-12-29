# 2027 Goal Tracker

A small React + Vite app for tracking GenAI and fitness hours against annual targets. Entries are saved in browser LocalStorage.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy to Vercel

1. Create a new GitHub repository, for example `goal-tracker-2027`.
2. Extract this project and push its contents to the repository root.
3. In Vercel, choose **Add New → Project** and import the GitHub repository.
4. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
5. Deploy. No environment variables or backend are required.

## Data storage

Progress is saved in LocalStorage in the browser and device where it is entered. Use **Backup** to download a JSON file and **Restore** to import it on another browser/device. Clearing browser site data can erase locally stored progress, so keep periodic backups.
