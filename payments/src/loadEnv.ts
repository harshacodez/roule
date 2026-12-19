/**
 * Must be imported first in the entry file. ES modules evaluate imports before other
 * top-level code, so this runs before firebase and PayPal read process.env.
 */
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { config } from "dotenv";

const envPath = resolve(import.meta.dir, "..", ".env");
const present = existsSync(envPath);
const result = config({ path: envPath, quiet: true });
const keyCount = result.parsed ? Object.keys(result.parsed).length : 0;

console.log(
  `[boot] .env path=${envPath} exists=${present} parsedKeys=${keyCount}` +
    (result.error ? ` dotenvError=${result.error.message}` : "")
);
