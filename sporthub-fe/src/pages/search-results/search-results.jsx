import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getFields } from "../../services/field-api";
import { buildFieldSearchParams, readFieldSearchParams } from "../../utils/search-params";
import SearchHeader from "./components/search-header";
import SearchFilters from "./components/search-filters";
import SearchFieldList from "./components/search-field-list";

export default function SearchResultsPage() {
  const [fetchState, setFetchState] = useState({
    queryKey: null,
    fields: [],
    error: "",
  });
  
  const [searchParams, setSearchParams] = useSearchParams();
  const resultsRef = useRef(null);

  const initialValues = readFieldSearchParams(searchParams);
  // Tách riêng queryKey cho API (không chứa page) để bấm chuyển trang không gọi lại Backend
  const apiQueryKey = buildFieldSearchParams({
    fieldName: initialValues.fieldName,
    wards: initialValues.wards,
    fieldTypes: initialValues.fieldTypes,
  }).toString();
  const isLoading = fetchState.queryKey === null;

  useEffect(() => {
    let isCancelled = false;
    const currentFilters = readFieldSearchParams(new URLSearchParams(apiQueryKey));

    getFields({
      q: currentFilters.fieldName,
      wards: currentFilters.wards,
      types: currentFilters.fieldTypes,
    })
      .then((result) => {
        if (!isCancelled) {
          setFetchState({ queryKey: apiQueryKey, fields: result, error: "" });
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setFetchState({
            queryKey: apiQueryKey,
            fields: [],
            error: err.message || "Không thể tải danh sách sân bóng.",
          });
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [apiQueryKey]);

  useLayoutEffect(() => {
    if (fetchState.queryKey === null || !resultsRef.current) return;
    const resultsTop =
      resultsRef.current.getBoundingClientRect().top + window.scrollY - 84;
    if (window.scrollY > resultsTop) {
      window.scrollTo({ top: Math.max(0, resultsTop), behavior: "instant" });
    }
  }, [fetchState.queryKey]);

  const handleSearch = (filters) => {
    setSearchParams(buildFieldSearchParams({ ...filters, page: 1 }));
  };

  const handleRemoveFilterChip = (chipType, chipValue) => {
    const nextFilters = { ...initialValues, page: 1 };
    if (chipType === "q") nextFilters.fieldName = "";
    if (chipType === "ward") {
      nextFilters.wards = initialValues.wards.filter((item) => item !== chipValue);
    }
    if (chipType === "type") {
      nextFilters.fieldTypes = initialValues.fieldTypes.filter((item) => item !== chipValue);
    }
    setSearchParams(buildFieldSearchParams(nextFilters));
  };

  const handleToggleFilterValue = (key, value) => {
    const currentList = initialValues[key] || [];
    const nextList = currentList.includes(value)
      ? currentList.filter((item) => item !== value)
      : [...currentList, value];

    setSearchParams(
      buildFieldSearchParams({
        ...initialValues,
        [key]: nextList,
        page: 1,
      })
    );
  };

  const handleResetFilters = () => {
    setSearchParams({});
  };

  const handlePageChange = (nextPage) => {
    setSearchParams(buildFieldSearchParams({ ...initialValues, page: nextPage }));
    if (resultsRef.current) {
      const resultsTop =
        resultsRef.current.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, resultsTop), behavior: "smooth" });
    }
  };

  const handleSortChange = (nextSort) => {
    setSearchParams(
      buildFieldSearchParams({ ...initialValues, sort: nextSort, page: 1 })
    );
  };

  return (
    <div className="bg-pale-green text-ink">
      <SearchHeader initialValues={initialValues} onSearch={handleSearch} />

      <section
        ref={resultsRef}
        className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-12 [overflow-anchor:none]"
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-8 items-start">
          <SearchFilters
            activeFilters={initialValues}
            onToggleFieldType={(type) => handleToggleFilterValue("fieldTypes", type)}
            onToggleWard={(ward) => handleToggleFilterValue("wards", ward)}
            onResetFilters={handleResetFilters}
          />
          <SearchFieldList
            fields={fetchState.fields}
            isLoading={isLoading}
            error={fetchState.error}
            activeFilters={initialValues}
            currentPage={initialValues.page}
            sortBy={initialValues.sort}
            onSortChange={handleSortChange}
            onPageChange={handlePageChange}
            onRemoveFilter={handleRemoveFilterChip}
          />
        </div>
      </section>
    </div>
  );
}