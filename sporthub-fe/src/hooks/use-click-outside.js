import { useEffect, useRef } from "react";

// ===== HOOK TỰ ĐÓNG KHI CLICK/CHẠM RA NGOÀI HOẶC NHẤN ESCAPE =====
export function useClickOutside(containerRef, onClose, enabled = true) {
  // Giữ callback mới nhất qua ref để không phải gỡ rồi gắn lại listener mỗi lần component render
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onCloseRef.current();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onCloseRef.current();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [containerRef, enabled]);
}
