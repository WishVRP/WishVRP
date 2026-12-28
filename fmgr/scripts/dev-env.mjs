// Legt .env.local mit zufälligen lokalen Schlüsseln an, falls sie fehlt.
import fs from "node:fs"; import { randomBytes } from "node:crypto";
if (!fs.existsSync(".env.local")) {
  const r = () => randomBytes(32).toString("hex");
  fs.writeFileSync(".env.local", fs.readFileSync(".env.example", "utf8").replace(/^AUTH_SECRET=$/m, `AUTH_SECRET=${r()}`).replace(/^CHECKER_TOKEN=$/m, `CHECKER_TOKEN=${r()}`));
  console.log(".env.local angelegt");
}
