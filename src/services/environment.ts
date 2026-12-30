import dotenv from "dotenv";

export function loadDotEnv(): void {
  dotenv.config({ quiet: true });
}
