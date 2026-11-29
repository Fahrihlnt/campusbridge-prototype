"use client";

import { useEffect } from "react";
import { useCampusBridgeStore } from "@/store/useCampusBridgeStore";

export function StoreHydrator() {
  useEffect(() => {
    useCampusBridgeStore.persist.rehydrate();
  }, []);

  return null;
}
