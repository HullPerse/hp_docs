import { healthSchema } from "{{HEALTH_IMPORT}}";

export const fetchHealth = async () => {
  const response = await fetch("/api/health", { credentials: "same-origin" });

  if (!response.ok) throw new Error("Health request failed");

  const payload: unknown = await response.json();

  return healthSchema.parse(payload);
};
