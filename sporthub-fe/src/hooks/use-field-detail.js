import { useEffect, useState } from "react";
import { getFieldDetail, getFieldSchedule } from "../services/field-api";

// ===== HOOK TẢI CHI TIẾT CỤM SÂN & LỊCH TRỐNG THEO NGÀY =====
export function useFieldDetail(fieldId, selectedDate, preloadedField = null) {
  const [reloadTick, setReloadTick] = useState(0); // Tăng khi user bấm "Thử lại"
  const [fieldState, setFieldState] = useState({ loadedId: null, field: null, error: "" });
  const [scheduleState, setScheduleState] = useState({
    loadedKey: null,
    loadedFieldId: null, // Ghi nhớ lịch đang giữ thuộc sân nào để đổi ngày không bị chớp
    groups: [],
    error: "",
  });

  // 1. Tải thông tin cụm sân (chỉ chạy lại khi đổi fieldId)
  useEffect(() => {
    let active = true; // Chặn setState nếu user đã rời trang

    getFieldDetail(fieldId)
      .then((field) => {
        if (active) setFieldState({ loadedId: fieldId, field, error: "" });
      })
      .catch((err) => {
        if (active) {
          setFieldState({
            loadedId: fieldId,
            field: null,
            error: err.message || "Không thể tải thông tin cụm sân.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [fieldId]);

  // 2. Tải lịch trống theo ngày (chạy lại khi đổi sân, đổi ngày hoặc bấm "Thử lại")
  const scheduleKey = `${fieldId}|${selectedDate}|${reloadTick}`;
  useEffect(() => {
    let active = true;

    getFieldSchedule(fieldId, selectedDate)
      .then((data) => {
        if (active) {
          setScheduleState({
            loadedKey: scheduleKey,
            loadedFieldId: fieldId,
            groups: data.groups,
            error: "",
          });
        }
      })
      .catch((err) => {
        if (active) {
          setScheduleState({
            loadedKey: scheduleKey,
            loadedFieldId: fieldId,
            groups: [],
            error: err.message || "Không thể tải lịch sân trống.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [fieldId, selectedDate, scheduleKey]);

  const isFieldLoaded = fieldState.loadedId === fieldId;
  const isScheduleLoaded = scheduleState.loadedKey === scheduleKey;

  return {
    field: isFieldLoaded ? fieldState.field : preloadedField, // Hiện tạm dữ liệu từ FieldCard lúc chờ API
    isLoadingField: !isFieldLoaded && !preloadedField,
    fieldError: isFieldLoaded ? fieldState.error : "",
    scheduleGroups: scheduleState.loadedFieldId === fieldId ? scheduleState.groups : [],
    isLoadingSchedule: !isScheduleLoaded,
    scheduleError: isScheduleLoaded ? scheduleState.error : "",
    reloadSchedule: () => setReloadTick((k) => k + 1),
  };
}