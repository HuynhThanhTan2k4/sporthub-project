import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { buildFieldSearchParams } from "../../../utils/search-params";

// ===== 1. DỮ LIỆU CÁC LOẠI SÂN =====
const FIELD_TYPES = [
  { code: "Sân 5", name: "Sân 5 người", description: "Phù hợp đội nhỏ, giao hữu" },
  { code: "Sân 7", name: "Sân 7 người", description: "Linh hoạt, phổ biến nhất" },
  { code: "Sân 11", name: "Sân 11 người", description: "Chuẩn thi đấu, không gian lớn" },
];

// ===== 2. ICON MẶT SÂN BÓNG ĐÁ TỐI GIẢN (SVG ĐỒNG BỘ BẢNG MÀU) =====
function FieldPitchIcon() {
  return (
    <svg
      viewBox="0 0 36 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-6 w-6 text-accent transition-colors duration-200 group-hover:text-heading"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="32"
        height="22"
        rx="2.5"
        className="fill-light-green/40 stroke-current"
        strokeWidth="1.8"
      />
      <line x1="18" y1="2" x2="18" y2="24" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="18" cy="13" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M2 8H6.5V18H2" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M34 8H29.5V18H34" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

// ===== 3. COMPONENT CHÍNH SECTION 2 =====
export default function FieldTypesSection() {
  
  const navigate = useNavigate();

  const handleSelectFieldType = (fieldTypeCode) => {
    const query = buildFieldSearchParams({ fieldTypes: [fieldTypeCode] }).toString();
    navigate(`/fields?${query}`);
  };
  
  return (
    <section
      aria-labelledby="tieu-de-loai-san"
      /* Khoảng cách trên và dưới bằng nhau đối xứng qua py-12 sm:py-16 */
      className="bg-mint py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* 3.1. KHỐI TIÊU ĐỀ & MÔ TẢ ĐƯỢC LÀM MỚI */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="font-heading text-xs sm:text-sm font-semibold uppercase tracking-wider text-eyebrow">
              Phân loại theo quy mô trận đấu
            </span>
            <h2
              id="tieu-de-loai-san"
              className="mt-1 font-heading text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-heading"
            >
              Chọn sân theo nhu cầu của bạn
            </h2>
          </div>

          {/* Nội dung mô tả mới theo Phương án A */}
          <p className="max-w-xl font-body text-sm sm:text-base text-ink-muted leading-relaxed">
            Dễ dàng tìm mặt sân phù hợp với quy mô đội hình, từ những trận giao
            hữu 5 người nhanh gọn đến các giải đấu 11 người tiêu chuẩn.
          </p>
        </div>

        {/* 3.2. KHỐI 3 THẺ ĐƠN GIẢN */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6">
          {FIELD_TYPES.map((fieldType) => (
            <button
              key={fieldType.code}
              type="button"
              onClick={() => handleSelectFieldType(fieldType.code)}
              className="group flex items-center justify-between rounded-2xl border border-border-subtle bg-surface p-4.5 text-left shadow-[0_2px_8px_rgba(24,56,45,0.04)] transition-all duration-200 hover:border-accent hover:shadow-[0_4px_12px_rgba(24,56,45,0.08)] cursor-pointer"
            >
              {/* Khối trái: Icon + Thông tin */}
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-muted transition-colors duration-200 group-hover:bg-border-subtle/50">
                  <FieldPitchIcon />
                </div>

                <div>
                  <h3 className="font-heading text-lg sm:text-xl font-bold text-heading">
                    {fieldType.name}
                  </h3>
                  <p className="mt-0.5 font-body text-xs text-ink-muted">
                    {fieldType.description}
                  </p>
                </div>
              </div>

              {/* Khối phải: Mũi tên */}
              <ChevronRight
                size={18}
                className="shrink-0 text-eyebrow transition-transform duration-200 group-hover:translate-x-1 group-hover:text-heading"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
