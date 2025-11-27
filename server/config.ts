// Simple environment validation and central config for server
export function getRequiredEnv(key: string): string {
  const val = process.env[key];
  if (!val || val.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return val;
}

export const config = {
  OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? "",
  PORT: process.env.PORT ?? "5000",
};

export function validateServerEnv() {
  const missing: string[] = [];
  if (!config.OPENAI_API_KEY) missing.push("OPENAI_API_KEY");
  // Add other critical env checks here if needed (DATABASE_URL, FIREBASE_* etc.)

  if (missing.length) {
    throw new Error(`Missing required server environment variables: ${missing.join(", ")}`);
  }
}
