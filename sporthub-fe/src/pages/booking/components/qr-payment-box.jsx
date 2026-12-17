import { useState } from "react";
import { Check, Copy, QrCode } from "lucide-react";
import { formatCurrencyVnd } from "../../../utils/format-utils";

function buildFallbackQrCells(seedText) {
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
        : (r * 19 + c * 37 + hash) % 5 < 2;
      if (filled) cells.push({ r, c });
    }
  }

  return { size, cells };
}

function TransferRow({ label, value, copyValue, copiedKey, onCopy, highlight = false }) {
  const isCopied = copiedKey === label;

  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div className="min-w-0">
        <p className="font-body text-xs font-medium text-ink-muted">{label}</p>
        <p
          className={`mt-0.5 truncate font-body text-sm font-bold ${
            highlight ? "text-accent" : "text-heading"
          }`}
        >
          {value}
        </p>
      </div>

      {copyValue && (
        <button
          type="button"
          onClick={() => onCopy(label, copyValue)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1 font-body text-xs font-semibold text-ink-muted transition-colors hover:border-accent hover:text-heading cursor-pointer"
        >
          {isCopied ? (
            <>
              <Check size={12} className="text-accent" />
              <span className="text-accent">Đã chép</span>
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

export default function QrPaymentBox({ bookingCode, amount, bankQr }) {
  const [copiedKey, setCopiedKey] = useState("");
  const [useFallbackSvg, setUseFallbackSvg] = useState(!bankQr?.vietQrUrl);
  const qrData = buildFallbackQrCells(`${bookingCode}-${amount}`);

  const bankName = bankQr?.bankName || "MB Bank (Ngân hàng Quân Đội)";
  const accountNo = bankQr?.accountNo || "0901234567";
  const accountName = bankQr?.accountName || "SPORTHUB VIET NAM";

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(String(text));
    } catch {
      // ignore clipboard errors
    }
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((current) => (current === key ? "" : current));
    }, 1500);
  };

  return (
    <div className="rounded-xl border border-border-subtle bg-surface-muted/50 p-4 sm:p-5">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <div className="flex shrink-0 flex-col items-center">
          {/* Giữ nền trắng cho khung mã QR để camera điện thoại quét chuẩn ở Dark Mode */}
          <div className="rounded-2xl border border-light-green bg-white p-3 shadow-xs text-[#18382d]">
            {!useFallbackSvg && bankQr?.vietQrUrl ? (
              <img
                src={bankQr.vietQrUrl}
                alt={`Mã VietQR thanh toán cho đơn ${bookingCode}`}
                onError={() => setUseFallbackSvg(true)}
                className="size-40 sm:size-44 rounded-lg object-contain"
              />
            ) : (
              <svg
                viewBox={`0 0 ${qrData.size} ${qrData.size}`}
                className="size-36 sm:size-40 text-[#18382d]"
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
            )}
          </div>
          <span className="mt-2 inline-flex items-center gap-1 font-body text-xs font-semibold text-ink-muted">
            <QrCode size={12} className="text-accent" />
            Quét bằng app Ngân hàng / MoMo
          </span>
        </div>

        <div className="w-full min-w-0 flex-1 divide-y divide-border-subtle">
          <TransferRow label="Ngân hàng" value={bankName} />
          <TransferRow
            label="Số tài khoản"
            value={accountNo}
            copyValue={accountNo}
            copiedKey={copiedKey}
            onCopy={handleCopy}
          />
          <TransferRow label="Chủ tài khoản" value={accountName} />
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
