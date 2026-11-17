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

  const pageNumber = Number.parseInt(filters.page, 10);
  if (Number.isFinite(pageNumber) && pageNumber > 1) {
    params.set("page", String(pageNumber));
  }

  if (typeof filters.sort === "string" && filters.sort.trim()) {
    params.set("sort", filters.sort.trim());
  }

  return params;
}

export function readFieldSearchParams(searchParams) {
  const wards = searchParams.getAll("ward").filter(Boolean);
  const fieldTypes = searchParams.getAll("type").filter(Boolean);
  const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);

  return {
    fieldName: searchParams.get("q") || "",
    ward: wards[0] || "",
    wards,
    playDate: searchParams.get("date") || "",
    startTime: searchParams.get("time") || "",
    fieldType: fieldTypes[0] || "",
    fieldTypes,
    page: Number.isFinite(parsedPage) && parsedPage > 1 ? parsedPage : 1,
    sort: searchParams.get("sort") || "",
  };
}