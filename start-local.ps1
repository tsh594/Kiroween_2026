$ErrorActionPreference = "Stop"

# Ensure minimal .env files exist so local setup works out of the box
if (-not (Test-Path "tandem-app/server/.env")) {
  "PORT=3001`nCLIENT_ORIGIN=http://localhost:3000`nSERVER_URL=http://localhost:3001" | Set-Content "tandem-app/server/.env"
}
if (-not (Test-Path "tandem-app/client/.env")) {
  "VITE_API_URL=http://localhost:3001" | Set-Content "tandem-app/client/.env"
}

if (-not (Test-Path "tandem-app/server/node_modules")) {
  npm install --prefix tandem-app/server
}
if (-not (Test-Path "tandem-app/client/node_modules")) {
  npm install --prefix tandem-app/client
}

Write-Host "Starting Tandem server (http://localhost:3001) and client (http://localhost:3000)..." -ForegroundColor Green
npx concurrently -k -n SERVER,CLIENT -c green,cyan "npm start --prefix tandem-app/server" "npm run dev --prefix tandem-app/client -- --port 3000"