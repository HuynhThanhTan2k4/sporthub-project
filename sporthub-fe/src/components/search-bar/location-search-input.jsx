import { useMemo } from "react";
import { MapPin, Search, X } from "lucide-react";
import { filterWardOptions } from "../../utils/text-utils";

// ===== 2. COMPONENT Ô TÌM TÊN SÂN & PHƯỜNG / KHU VỰC =====
export default function LocationSearchInput({
  fieldName = "",
  ward = "",
  wardOptions = [],
  isLoadingWards = false,
  wardsError = "",
  isOpen = false,
  showValidationError = false,
  onOpen,
  onChangeText,
  onSelectWard,
  onClear,
}) {
  const displayKeyword = ward || fieldName;

  const filteredWardOptions = useMemo(() => {
    // Khi đã chọn chính xác 1 phường hoặc chưa gõ gì, hiện danh sách phường phổ biến
    if (ward || !fieldName.trim()) {
      return wardOptions.slice(0, 12);
    }
    return filterWardOptions(wardOptions, fieldName);
  }, [wardOptions, ward, fieldName]);

  return (
    <div className="relative">
      <label
        htmlFor="tim-kiem-san"
        className="mb-1.5 flex items-center gap-1.5 font-heading text-sm font-semibold uppercase tracking-wider text-heading"
      >
        <Search size={14} className="text-accent shrink-0" />
        <span>Tên sân hoặc phường/khu vực</span>
      </label>

      <div className="relative">
        <input
          id="tim-kiem-san"
          type="text"
          autoComplete="off"
          value={displayKeyword}
          aria-describedby={showValidationError ? "search-validation-tooltip" : undefined}
          onFocus={onOpen}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Nhập tên sân, đường, phường..."
          className="w-full h-11 rounded-xl border border-white dark:border-border-subtle bg-surface pl-3.5 pr-9 font-body text-sm font-medium text-ink placeholder:font-medium placeholder:text-ink-muted outline-none transition-all hover:border-accent/60 focus:border-accent focus:ring-2 focus:ring-accent/20"
        />
        {displayKeyword && (
          <button
            type="button"
            aria-label="Xóa từ khóa tìm kiếm"
            onClick={onClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted hover:bg-surface-muted hover:text-heading cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {showValidationError && (
        <div
          id="search-validation-tooltip"
          role="alert"
          className="absolute left-0 top-[calc(100%+10px)] z-50 w-max max-w-full sm:max-w-sm rounded-lg bg-red-600 px-3.5 py-2 font-body text-xs sm:text-sm font-medium text-white shadow-lg"
        >
          <span
            aria-hidden="true"
            className="absolute -top-1 left-5 size-2.5 rotate-45 bg-red-600"
          />
          Vui lòng nhập từ khóa hoặc chọn ít nhất một tiêu chí.
        </div>
      )}

      {/* Bảng gợi ý Phường / Khu vực */}
      {isOpen && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-50 w-full min-w-[270px] rounded-xl border border-border-subtle bg-surface-elevated p-1.5 shadow-2xl font-body">
          <div className="mb-1 border-b border-border-subtle px-2.5 py-1.5 font-heading text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {ward || !fieldName.trim()
              ? "Phường / Khu vực phổ biến"
              : "Gợi ý phường phù hợp"}
          </div>

          {isLoadingWards ? (
            <p
              role="status"
              className="px-2.5 py-2.5 font-body text-xs text-ink-muted leading-relaxed"
            >
              Đang tải danh sách phường...
            </p>
          ) : wardsError ? (
            <p
              role="alert"
              className="px-2.5 py-2.5 font-body text-xs text-red-600 leading-relaxed"
            >
              {wardsError}
            </p>
          ) : wardOptions.length === 0 ? (
            <p className="px-2.5 py-2.5 font-body text-xs text-ink-muted leading-relaxed">
              Chưa có phường/xã có sân bóng để hiển thị.
            </p>
          ) : filteredWardOptions.length > 0 ? (
            <div className="max-h-72 overflow-y-auto flex flex-col gap-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {filteredWardOptions.map((item) => {
                const isSelected = ward === item.ward;
                return (
                  <button
                    key={item.ward}
                    type="button"
                    onClick={() => onSelectWard(item.ward)}
                    className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-emerald text-white"
                        : "text-ink hover:bg-surface-muted hover:text-heading"
                    }`}
                  >
                    <span
                      className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? "bg-white/15 text-white"
                          : "bg-surface-muted text-accent"
                      }`}
                    >
                      <MapPin size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`font-body text-sm truncate ${
                          isSelected ? "font-semibold text-white" : "font-medium text-ink"
                        }`}
                      >
                        {item.ward}
                      </div>
                      <div
                        className={`font-body text-xs truncate ${
                          isSelected ? "text-light-green" : "text-ink-muted"
                        }`}
                      >
                        {item.legacyArea ? `${item.legacyArea} cũ · ` : ""}
                        {item.city}
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-body text-xs font-semibold ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-surface-muted text-accent"
                      }`}
                    >
                      {item.fieldCount} sân
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="px-2.5 py-2.5 font-body text-xs text-ink-muted leading-relaxed">
              Không có phường khớp với từ khóa — bấm{" "}
              <span className="font-semibold text-heading">Tìm sân</span> để tìm theo tên sân hoặc tên đường.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
