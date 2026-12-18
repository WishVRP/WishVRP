// Lädt .env für CLI-Skripte (Node ≥ 20.12)
import fs from "node:fs";
if (fs.existsSync(".env")) process.loadEnvFile(".env");
