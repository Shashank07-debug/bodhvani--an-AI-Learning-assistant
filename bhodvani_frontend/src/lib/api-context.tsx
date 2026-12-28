import * as React from "react";
import { createApiClient, type BodhvaniApiClient } from "@/lib/api-client";
import { useAppStore } from "@/stores/app-store";

const ApiContext = React.createContext<BodhvaniApiClient | null>(null);

export function ApiProvider({ children }: { children: React.ReactNode }) {
  const client = React.useMemo(
    () =>
      createApiClient({
        getToken: () => useAppStore.getState().token,
        onUnauthorized: () => {
          const currentPath = `${window.location.pathname}${window.location.search}`;
          useAppStore.getState().clearAuth(currentPath === "/" ? null : currentPath);
        },
      }),
    [],
  );

  return <ApiContext.Provider value={client}>{children}</ApiContext.Provider>;
}

export function useApi(): BodhvaniApiClient {
  const ctx = React.useContext(ApiContext);
  if (!ctx) {
    throw new Error("useApi must be used within an ApiProvider");
  }
  return ctx;
}
