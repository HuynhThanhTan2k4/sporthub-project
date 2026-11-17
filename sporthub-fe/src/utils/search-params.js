import { TODAY_DATE } from "./date-utils";

// ===== TIỆN ÍCH CHUYỂN ĐỔI ĐIỀU KIỆN TÌM SÂN <-> URL QUERY PARAMS =====
function appendParamValues(params, key, rawValue) {
  const values = Array.isArray(rawValue) ? rawValue : [rawValue];

  values.forEach((item) => {
    const cleaned = typeof item === "string" ? item.trim() : "";
    if (!cleaned) return;
    if (key === "date" && cleaned === TODAY_DATE) return;
    params.append(key, cleaned);
  });
}

export function buildFieldSearchParams(filters = {}) {
  const params = new URLSearchParams();

  appendParamValues(params, "q", filters.fieldName);
  appendParamValues(params, "ward", filters.wards ?? filters.ward);
  appendParamValues(params, "date", filters.playDate);
  appendParamValues(params, "time", filters.startTime);
  appendParamValues(params, "type", filters.fieldTypes ?? filters.fieldType);

  return params;
}

export function readFieldSearchParams(searchParams) {
  const wards = searchParams.getAll("ward").filter(Boolean);
  const fieldTypes = searchParams.getAll("type").filter(Boolean);

  return {
    fieldName: searchParams.get("q") || "",
    ward: wards[0] || "",
    wards,
    playDate: searchParams.get("date") || "",
    startTime: searchParams.get("time") || "",
    fieldType: fieldTypes[0] || "",
    fieldTypes,
  };
}