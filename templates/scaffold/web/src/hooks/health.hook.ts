import { useQuery } from "@tanstack/react-query";
import { fetchHealth } from "@/api/health.api";

export const useHealth = () =>
  useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth,
  });
