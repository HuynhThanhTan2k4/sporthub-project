import { useState } from "react";
import { Check, Copy, QrCode } from "lucide-react";
import { formatCurrencyVnd } from "../../../data/mock-field-detail";

// ===== 1. THÔNG TIN TÀI KHOẢN NHẬN CHUYỂN KHOẢN (MINH HỌA) =====
const MOCK_BANK_INFO = {
  bankName: "MB Bank (Ngân hàng Quân Đội)",
  accountNumber: "0901234567",
  accountHolder: "SPORTHUB VIET NAM",
};

// Sinh ma trận chấm QR minh họa 17x17 ổn định theo mã đơn (không phụ thuộc mạng ngoài)
function buildMockQrCells(seedText) {
  const size = 17;
  const cells = [];

  const isFinderArea = (r, c) =>
    (r < 5 && c < 5) || (r < 5 && c >= size - 5) || (r >= size - 5 && c < 5);

  const isFinderFilled = (r, c) => {
    const localR = r >= size - 5 ? r - (size - 5) : r;
    const localC = c >= size - 5 ? c - (size - 5) : c;
    const isOuterBorder = localR === 0 || localR === 4 || localC === 0 || localC === 4;
    const isCenterDot = localR === 2 && localC === 2;
    return isOuterBorder || isCenterDot;
  };

  let hash = 7;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 10007;
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const filled = isFinderArea(r, c)
        ? isFinderFilled(r, c)
        : ((r * 19 + c * 37 + hash) % 5) < 2;
      if (filled) {
        cells.push({ r, c });
      }
    }
  }

  return { size, cells };
}

// ===== 2. DÒNG THÔNG TIN CHUYỂN KHOẢN CÓ NÚT SAO CHÉP =====
function TransferRow({ label, value, copyValue, copiedKey, onCopy, highlight = false }) {
  const isCopied = copiedKey === label;

  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <p className="font-body text-xs font-medium text-ink-muted">{label}</p>
        <p
          className={`mt-0.5 truncate font-body text-sm font-bold ${
            highlight ? "text-emerald" : "text-forest"
          }`}
        >
          {value}
        </p>
      </div>

      {copyValue && (
        <button
          type="button"
          onClick={() => onCopy(label, copyValue)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-light-green bg-white px-2.5 py-1 font-body text-xs font-semibold text-ink-muted transition-colors hover:border-emerald hover:text-forest cursor-pointer"
        >
          {isCopied ? (
            <>
              <Check size={12} className="text-emerald" />
              <span className="text-emerald">Đã chép</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Chép</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}

// ===== 3. KHUNG MÃ QR & THÔNG TIN CHUYỂN KHOẢN (BƯỚC 4) =====
export default function QrPaymentBox({ bookingCode, amount }) {
  const [copiedKey, setCopiedKey] = useState("");
  const qrData = buildMockQrCells(`${bookingCode}-${amount}`);

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(String(text));
    } catch {
      // Bỏ qua nếu trình duyệt chặn quyền clipboard
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((current) => (current === key ? "" : current));
    }, 1500);
  };

  return (
    <div className="rounded-xl border border-light-green bg-page/70 p-4 sm:p-5">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        {/* Cột trái: Ảnh mã QR động (minh họa SVG; khi nối API thay bằng ảnh VietQR) */}
        <div className="flex shrink-0 flex-col items-center">
          <div className="rounded-2xl border border-light-green bg-white p-3 shadow-xs">
            <svg
              viewBox={`0 0 ${qrData.size} ${qrData.size}`}
              className="size-36 sm:size-40 text-forest"
              role="img"
              aria-label={`Mã QR thanh toán cho đơn ${bookingCode}`}
            >
              <rect width={qrData.size} height={qrData.size} fill="#FFFFFF" />
              {qrData.cells.map(({ r, c }) => (
                <rect
                  key={`${r}-${c}`}
                  x={c}
                  y={r}
                  width={0.92}
                  height={0.92}
                  rx={0.14}
                  fill="currentColor"
                />
              ))}
            </svg>
          </div>
          <span className="mt-2 inline-flex items-center gap-1 font-body text-xs font-semibold text-ink-muted">
            <QrCode size={12} className="text-emerald" />
            Quét bằng app Ngân hàng / MoMo
          </span>
        </div>

        {/* Cột phải: Thông tin chuyển khoản thủ công & nút sao chép */}
        <div className="w-full min-w-0 flex-1 divide-y divide-light-green/70">
          <TransferRow label="Ngân hàng" value={MOCK_BANK_INFO.bankName} />
          <TransferRow
            label="Số tài khoản"
            value={MOCK_BANK_INFO.accountNumber}
            copyValue={MOCK_BANK_INFO.accountNumber}
            copiedKey={copiedKey}
            onCopy={handleCopy}
          />
          <TransferRow label="Chủ tài khoản" value={MOCK_BANK_INFO.accountHolder} />
          <TransferRow
            label="Số tiền cần chuyển"
            value={formatCurrencyVnd(amount)}
            copyValue={amount}
            copiedKey={copiedKey}
            onCopy={handleCopy}
            highlight
          />
          <TransferRow
            label="Nội dung chuyển khoản (bắt buộc)"
            value={bookingCode}
            copyValue={bookingCode}
            copiedKey={copiedKey}
            onCopy={handleCopy}
            highlight
          />
        </div>
      </div>
    </div>
  );
}
