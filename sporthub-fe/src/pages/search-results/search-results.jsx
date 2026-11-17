import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getFields } from "../../services/field-api";
import { buildFieldSearchParams, readFieldSearchParams } from "../../utils/search-params";
import SearchHeader from "./components/search-header";
import SearchFilters from "./components/search-filters";
import SearchFieldList from "./components/search-field-list";

export default function SearchResultsPage() {
  const [fields, setFields] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

  const queryKey = searchParams.toString();
  const initialValues = readFieldSearchParams(searchParams);

  useEffect(() => {
    let isCancelled = false;
    const currentFilters = readFieldSearchParams(new URLSearchParams(queryKey));

    setIsLoading(true);
    setError("");

    getFields({
      q: currentFilters.fieldName,
      wards: currentFilters.wards,
      types: currentFilters.fieldTypes,
    })
      .then((result) => {
        if (!isCancelled) setFields(result);
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(err.message || "Không thể tải danh sách sân bóng.");
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [queryKey]);

  const handleSearch = (filters) => {
    setSearchParams(buildFieldSearchParams(filters));
  };

  const handleRemoveFilterChip = (chipType, chipValue) => {
    const nextFilters = { ...initialValues };
    if (chipType === "q") nextFilters.fieldName = "";
    if (chipType === "ward") {
      nextFilters.wards = initialValues.wards.filter((item) => item !== chipValue);
    }
    if (chipType === "type") {
      nextFilters.fieldTypes = initialValues.fieldTypes.filter((item) => item !== chipValue);
    }
    setSearchParams(buildFieldSearchParams(nextFilters));
  };

  return (
    <div className="min-h-screen bg-pale-green text-ink">
      <SearchHeader initialValues={initialValues} onSearch={handleSearch} />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-12">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-8 items-start">
          <SearchFilters />
          <SearchFieldList
            fields={fields}
            isLoading={isLoading}
            error={error}
            activeFilters={initialValues}
            onRemoveFilter={handleRemoveFilterChip}
          />
        </div>
      </section>
    </div>
  );
}