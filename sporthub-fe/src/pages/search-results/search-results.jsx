import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useFieldSearch } from "../../hooks/use-field-search";
import { buildFieldSearchParams, readFieldSearchParams } from "../../utils/search-params";
import SearchHeader from "./components/search-header";
import SearchFilters from "./components/search-filters";
import SearchFieldList from "./components/search-field-list";

const MIN_FILTER_LOADING_MS = 500;

export default function SearchResultsPage() {

  const [searchParams, setSearchParams] = useSearchParams();
  const [searchBarVersion, setSearchBarVersion] = useState(0);
  const resultsRef = useRef(null);

  const initialValues = readFieldSearchParams(searchParams);
  
  // 1. Key dành riêng cho API Backend (đổi khi q / wards / types / date / time thay đổi)
  const filterQueryKey = buildFieldSearchParams({
    fieldName: initialValues.fieldName,
    wards: initialValues.wards,
    fieldTypes: initialValues.fieldTypes,
    playDate: initialValues.playDate,
    startTime: initialValues.startTime,
  }).toString();

  // 2. Key dành cho giao diện (đổi khi lọc, sắp xếp hoặc chuyển trang -> đều chạy Skeleton 500ms)
  const viewQueryKey = buildFieldSearchParams({
    fieldName: initialValues.fieldName,
    wards: initialValues.wards,
    fieldTypes: initialValues.fieldTypes,
    sort: initialValues.sort,
    page: initialValues.page,
  }).toString();

  // 3. LẤY DỮ LIỆU THEO BỘ LỌC 
  const {
    fields,
    error,
    isLoading: isFetching,
  } = useFieldSearch(filterQueryKey);

  // ===== 4. GIỮ SKELETON TỐI THIỂU 500MS CHO MỖI LẦN ĐỔI GIAO DIỆN =====
  const [loadingView, setLoadingView] = useState({
    queryKey: viewQueryKey,
    isPending: true,
  });

  // Đặt lại ngay khi key đổi, tránh hiển thị kết quả trước khi timer bắt đầu.
  // Điều kiện này cũng xử lý trường hợp chuyển nhanh A → B → A.
  if (loadingView.queryKey !== viewQueryKey) {
    setLoadingView({
      queryKey: viewQueryKey,
      isPending: true,
    });
  }

  useEffect(() => {
    const timerId = setTimeout(() => {
      setLoadingView((current) =>
        current.queryKey === viewQueryKey
          ? { ...current, isPending: false }
          : current
      );
    }, MIN_FILTER_LOADING_MS);

    return () => clearTimeout(timerId);
  }, [viewQueryKey]);

  const isWaitingForSkeleton =
    loadingView.queryKey !== viewQueryKey || loadingView.isPending;

  // Lỗi của request hiện tại được hiển thị ngay, không phải chờ timer.
  const isLoading = isFetching || (!error && isWaitingForSkeleton);

  useLayoutEffect(() => {
    if (!resultsRef.current) return;
    const resultsTop =
      resultsRef.current.getBoundingClientRect().top + window.scrollY - 84;
    if (window.scrollY > resultsTop) {
      window.scrollTo({ top: Math.max(0, resultsTop), behavior: "smooth" });
    }
  }, [viewQueryKey]);

  const handleSearch = (filters) => {
    setSearchBarVersion((prev) => prev + 1);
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
    setSearchBarVersion((prev) => prev + 1);
    setSearchParams({});
  };

  const handlePageChange = (nextPage) => {
    setSearchParams(buildFieldSearchParams({ ...initialValues, page: nextPage }));
  };

  const handleSortChange = (nextSort) => {
    setSearchParams(
      buildFieldSearchParams({ ...initialValues, sort: nextSort, page: 1 })
    );
  };

  return (
    <div className="bg-pale-green text-ink">
      <SearchHeader
        initialValues={initialValues}
        resetVersion={searchBarVersion}
        onSearch={handleSearch}
      />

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
            fields={fields}
            isLoading={isLoading}
            error={error}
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