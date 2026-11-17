import { useEffect, useState } from "react";
import { getFieldWards } from "../services/field-api";

// Lưu cache ngắn gọn trong phiên để HeroSection, SearchBar và SearchFilters không gọi lặp API
let cachedWards = null;
let pendingWardsPromise = null;

function loadFieldWardsOnce() {
  if (cachedWards) return Promise.resolve(cachedWards);
  if (!pendingWardsPromise) {
    pendingWardsPromise = getFieldWards()
      .then((result) => {
        cachedWards = result;
        return result;
      })
      .finally(() => {
        pendingWardsPromise = null;
      });
  }
  return pendingWardsPromise;
}

export function useFieldWards() {
  const [wardOptions, setWardOptions] = useState(() => cachedWards ?? []);

  useEffect(() => {
    if (cachedWards) return;
    let isCancelled = false;

    loadFieldWardsOnce()
      .then((result) => {
        if (!isCancelled) setWardOptions(result);
      })
      .catch(() => {
        if (!isCancelled) setWardOptions([]);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  return wardOptions;
}