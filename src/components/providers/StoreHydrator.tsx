"use client";

import { useEffect } from "react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";

export function StoreHydrator() {
  useEffect(() => {
    Promise.resolve(useCampusBridgeStore.persist.rehydrate()).finally(() => {
      useCampusBridgeStore.getState().setHasHydrated(true);
    });
  }, []);

  return null;
}
