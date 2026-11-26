// ===== 1. CÁC HÀM TIỆN ÍCH TÍNH TOÁN NGÀY THÁNG VÀ LỊCH =====

export function formatDateString(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function getTodayDateString() {
  const today = new Date();
  return formatDateString(
    today.getFullYear(),
    today.getMonth() + 1,
    today.getDate()
  );
}

export const TODAY_DATE = getTodayDateString();

// Tính thứ trong tuần (0: Chủ nhật, 1: Thứ 2, ..., 6: Thứ 7)
export function getDayOfWeek(year, month, day) {
  const monthOffsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  const adjustedYear = month < 3 ? year - 1 : year;
  return (
    (adjustedYear +
      Math.floor(adjustedYear / 4) -
      Math.floor(adjustedYear / 100) +
      Math.floor(adjustedYear / 400) +
      monthOffsets[month - 1] +
      day) %
    7
  );
}

export function getDaysInMonth(year, month) {
  if (month === 2) {
    const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return isLeapYear ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

// Định dạng hiển thị "Thứ [...], DD/MM/YYYY"
export function formatWeekdayAndDate(dateString) {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-").map(Number);
  const dayOfWeek = getDayOfWeek(year, month, day);
  const weekdayLabel = dayOfWeek === 0 ? "Chủ nhật" : `Thứ ${dayOfWeek + 1}`;
  return `${weekdayLabel}, ${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
}

// Tạo danh sách các ô ngày cho bảng lịch của 1 tháng (chuẩn lưới 7 cột)
export function buildMonthCalendar(year, month) {
  const firstDayOfWeek = getDayOfWeek(year, month, 1);
  // Đổi Chủ nhật (0) thành vị trí 6, Thứ 2 (1) thành vị trí 0
  const firstColumnIndex = (firstDayOfWeek + 6) % 7;

  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const daysInMonth = getDaysInMonth(year, month);
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);

  const calendarCells = [];

  // Các ngày cuối tháng trước
  for (let i = firstColumnIndex - 1; i >= 0; i--) {
    const day = daysInPrevMonth - i;
    calendarCells.push({
      day,
      dateString: formatDateString(prevYear, prevMonth, day),
      isCurrentMonth: false,
    });
  }

  // Các ngày trong tháng hiện tại
  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push({
      day,
      dateString: formatDateString(year, month, day),
      isCurrentMonth: true,
    });
  }

  // Các ngày đầu tháng sau cho đủ hàng 7 cột
  const remainingCells = (7 - (calendarCells.length % 7)) % 7;
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;

  for (let day = 1; day <= remainingCells; day++) {
    calendarCells.push({
      day,
      dateString: formatDateString(nextYear, nextMonth, day),
      isCurrentMonth: false,
    });
  }

  return calendarCells;
}

// Cộng thêm số ngày từ chuỗi "YYYY-MM-DD"
export function addDaysToDateString(baseDate, offsetDays) {
  const [year, month, day] = baseDate.split("-").map(Number);
  const date = new Date(year, month - 1, day + offsetDays);
  return formatDateString(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

// Nhãn thứ ngắn gọn cho thanh chọn ngày nhanh ("Hôm nay", "Thứ 6", "Chủ nhật")
export function getShortWeekdayLabel(dateString) {
  if (dateString === TODAY_DATE) return "Hôm nay";
  const [year, month, day] = dateString.split("-").map(Number);
  const dayOfWeek = getDayOfWeek(year, month, day);
  return dayOfWeek === 0 ? "Chủ nhật" : `Thứ ${dayOfWeek + 1}`;
}
