import { useRef, useState } from "react";
import { Search, Clock, LayoutGrid } from "lucide-react";
import { useClickOutside } from "../../hooks/use-click-outside";
import { TODAY_DATE } from "../../utils/date-utils";
import { useFieldWards } from "../../hooks/use-field-wards";
import LocationSearchInput from "./location-search-input";
import SelectOption from "./select-option";
import CalendarPicker from "./calendar-picker";
import {
  FIELD_TYPE_OPTIONS as BASE_FIELD_TYPE_OPTIONS,
  TIME_OPTIONS as BASE_TIME_OPTIONS,
} from "../../constants/field-options";

// ===== 1. DANH SÁCH LỰA CHỌN CẤU HÌNH =====
const TIME_OPTIONS = [
  { value: "", label: "Mọi khung giờ" },
  ...BASE_TIME_OPTIONS,
];

const FIELD_TYPE_OPTIONS = [
  { value: "", label: "Tất cả loại sân" },
  ...BASE_FIELD_TYPE_OPTIONS,
];

// ===== 2. COMPONENT THANH TÌM KIẾM CHÍNH =====
export default function SearchBar({ quickSelection = null, initialValues = {}, onWardChange, onSearch }) {
  const containerRef = useRef(null);
  

  const [filters, setFilters] = useState({
    fieldName: initialValues.fieldName || "",
    ward: quickSelection?.ward || "",
    playDate: initialValues.playDate || TODAY_DATE,
    startTime: initialValues.startTime || "",
    fieldType: "",
  });

  const [openPanel, setOpenPanel] = useState(null);
  const [isValidationVisible, setIsValidationVisible] = useState(false);
  const [appliedQuickVersion, setAppliedQuickVersion] = useState(
    quickSelection?.version || 0
  );

  const hasAnyFilter =
    filters.fieldName.trim() !== "" ||
    filters.ward !== "" ||
    filters.startTime !== "" ||
    filters.fieldType !== "" ||
    filters.playDate !== TODAY_DATE;

  const showValidationError = isValidationVisible && !hasAnyFilter;

  const {
    wardOptions,
    isLoading: isLoadingWards,
    error: wardsError,
  } = useFieldWards();

  const handleDismissOverlays = () => {
    setOpenPanel(null);
    setIsValidationVisible(false);
  };

  // Cập nhật ngay khi người dùng bấm lại chip phường gợi ý
  if (quickSelection && quickSelection.version !== appliedQuickVersion) {
    setAppliedQuickVersion(quickSelection.version);
    if (quickSelection.ward) {
      setFilters((prev) => ({
        ...prev,
        ward: quickSelection.ward,
        fieldName: "",
      }));
      setIsValidationVisible(false);
    }
  }

  useClickOutside(
    containerRef,
    handleDismissOverlays,
    openPanel !== null || showValidationError
  );

  const handleTogglePanel = (panelName) => {
    setIsValidationVisible(false);
    setOpenPanel((current) => (current === panelName ? null : panelName));
  };

  const handleSelectFilter = (key, value) => {
    setIsValidationVisible(false);
    setFilters((prev) => ({ ...prev, [key]: value }));
    setOpenPanel(null);
  };

  const handleOpenLocationPanel = () => {
    setIsValidationVisible(false);
    setOpenPanel("location");
  };

  const handleChangeLocationText = (text) => {
    setIsValidationVisible(false);
    setOpenPanel("location");
    setFilters((prev) => ({ ...prev, fieldName: text, ward: "" }));
    onWardChange?.("");
  };

  const handleSelectWardSuggestion = (wardName) => {
    setIsValidationVisible(false);
    setFilters((prev) => ({ ...prev, ward: wardName, fieldName: "" }));
    setOpenPanel(null);
    onWardChange?.(wardName);
  };

  const handleClearKeyword = () => {
    setIsValidationVisible(false);
    setFilters((prev) => ({ ...prev, ward: "", fieldName: "" }));
    setOpenPanel("location");
    onWardChange?.("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setOpenPanel(null);

    if (!hasAnyFilter) {
      setIsValidationVisible(true);
      return;
    }

    setIsValidationVisible(false);

    if (onSearch) {
      onSearch({
        ...filters,
        fieldName: filters.ward ? "" : filters.fieldName.trim(),
      });
    }
  };

  return (
    <form
      ref={containerRef}
      onSubmit={handleSubmit}
      className="relative z-30 w-full rounded-xl border border-white/60 bg-light-green p-4 md:p-5 shadow-xl text-left font-body"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        {/* 2.1. Ô gộp: Tìm tên sân hoặc Phường / Khu vực */}
        <div className="sm:col-span-2 lg:col-span-3">
          <LocationSearchInput
            fieldName={filters.fieldName}
            ward={filters.ward}
            wardOptions={wardOptions}
            isLoadingWards={isLoadingWards}
            wardsError={wardsError}
            isOpen={openPanel === "location"}
            showValidationError={showValidationError}
            onOpen={handleOpenLocationPanel}
            onChangeText={handleChangeLocationText}
            onSelectWard={handleSelectWardSuggestion}
            onClear={handleClearKeyword}
          />
        </div>

        {/* 2.2. Ngày chơi */}
        <div className="lg:col-span-3">
          <CalendarPicker
            value={filters.playDate}
            isOpen={openPanel === "play-date"}
            onToggle={() => handleTogglePanel("play-date")}
            onChange={(value) => handleSelectFilter("playDate", value)}
          />
        </div>

        {/* 2.3. Giờ bắt đầu */}
        <div className="lg:col-span-2">
          <SelectOption
            label="Giờ bắt đầu"
            icon={Clock}
            options={TIME_OPTIONS}
            value={filters.startTime}
            isTwoColumns
            isOpen={openPanel === "start-time"}
            onToggle={() => handleTogglePanel("start-time")}
            onChange={(value) => handleSelectFilter("startTime", value)}
          />
        </div>

        {/* 2.4. Loại sân */}
        <div className="lg:col-span-2">
          <SelectOption
            label="Loại sân"
            icon={LayoutGrid}
            options={FIELD_TYPE_OPTIONS}
            value={filters.fieldType}
            isOpen={openPanel === "field-type"}
            onToggle={() => handleTogglePanel("field-type")}
            onChange={(value) => handleSelectFilter("fieldType", value)}
          />
        </div>

        {/* 2.5. Nút Tìm sân */}
        <div className="sm:col-span-2 lg:col-span-2">
          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald px-4 font-body text-sm font-bold text-white hover:bg-forest transition-colors duration-200 cursor-pointer shadow-sm"
          >
            <Search size={16} className="shrink-0" />
            <span className="whitespace-nowrap">Tìm sân</span>
          </button>
        </div>
      </div>
    </form>
  );
}