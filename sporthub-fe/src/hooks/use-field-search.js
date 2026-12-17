import { useEffect, useRef, useState } from "react";
import { getFields } from "../services/field-api";
import { readFieldSearchParams } from "../utils/search-params";

export function useFieldSearch(filterQueryKey) {
  // ===== 1. QUẢN LÝ TRẠNG THÁI THEO BỘ LỌC =====
  const [state, setState] = useState({
    requestedKey: filterQueryKey,
    queryKey: null,
    fields: [],
    error: "",
  });

  const pendingRequestsRef = useRef(new Map());

  // Đặt lại trạng thái khi đổi bộ lọc, kể cả khi quay về bộ lọc trước.
  if (state.requestedKey !== filterQueryKey) {
    setState({
      requestedKey: filterQueryKey,
      queryKey: null,
      fields: [],
      error: "",
    });
  }

  // ===== 2. DÙNG CHUNG REQUEST CÙNG BỘ LỌC ĐANG CHẠY =====
  useEffect(() => {
    let isCancelled = false;
    const pendingRequests = pendingRequestsRef.current;

    let request = pendingRequests.get(filterQueryKey);

    if (!request) {
      const filters = readFieldSearchParams(
        new URLSearchParams(filterQueryKey)
      );

      request = getFields({
        q: filters.fieldName,
        wards: filters.wards,
        types: filters.fieldTypes,
        date: filters.playDate,
        time: filters.startTime,
      }).finally(() => {
        pendingRequests.delete(filterQueryKey);
      });

      pendingRequests.set(filterQueryKey, request);
    }

    // ===== 3. CHỈ NHẬN KẾT QUẢ CỦA EFFECT CÒN HIỆU LỰC =====
    request.then(
      (fields) => {
        if (isCancelled) return;

        setState({
          requestedKey: filterQueryKey,
          queryKey: filterQueryKey,
          fields,
          error: "",
        });
      },
      (error) => {
        if (isCancelled) return;

        setState({
          requestedKey: filterQueryKey,
          queryKey: filterQueryKey,
          fields: [],
          error: error.message || "Không thể tải danh sách sân bóng.",
        });
      }
    );

    return () => {
      isCancelled = true;
    };
  }, [filterQueryKey]);

  // ===== 4. TRẢ DỮ LIỆU VÀ TRẠNG THÁI REQUEST =====
  return {
    fields: state.fields,
    error: state.error,
    isLoading: state.queryKey !== filterQueryKey,
  };
}