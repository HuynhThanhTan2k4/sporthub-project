import { useEffect, useState } from "react";
import { getFieldWards } from "../services/field-api";

// ===== 1. DÙNG CHUNG CACHE VÀ REQUEST ĐANG CHẠY =====
let cachedWards = null;
let pendingWardsPromise = null;

function loadFieldWardsOnce() {
  if (cachedWards !== null) {
    return Promise.resolve(cachedWards);
  }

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

// ===== 2. QUẢN LÝ DỮ LIỆU, TRẠNG THÁI TẢI VÀ LỖI =====
export function useFieldWards() {
  const [state, setState] = useState(() => ({
    wardOptions: cachedWards ?? [],
    isLoading: cachedWards === null,
    error: "",
  }));

  useEffect(() => {
    let isCancelled = false;

    loadFieldWardsOnce()
      .then((wardOptions) => {
        if (isCancelled) return;

        setState({
          wardOptions,
          isLoading: false,
          error: "",
        });
      })
      .catch((err) => {
        if (isCancelled) return;

        setState({
          wardOptions: [],
          isLoading: false,
          error: err.message || "Không thể tải danh sách phường/xã.",
        });
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  return state;
}