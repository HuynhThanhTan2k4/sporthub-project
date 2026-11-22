package com.sporthub.common.util;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

public final class TextNormalizer {

    private static final Pattern COMBINING_MARKS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
    private static final Pattern GLUED_ADMIN_NUMBER = Pattern.compile("\\b(quan|phuong)(\\d+)\\b");

    // ===== CHUẨN HÓA CHUỖI TIẾNG VIỆT: BỎ DẤU, CHUYỂN CHỮ THƯỜNG =====
    public static String normalize(String input) {
        if (input == null) {
            return "";
        }
        String trimmed = input.trim().toLowerCase(Locale.ROOT);
        String decomposed = Normalizer.normalize(trimmed, Normalizer.Form.NFD);
        String unaccented = COMBINING_MARKS.matcher(decomposed)
                .replaceAll("")
                .replace('đ', 'd')
                .replaceAll("\\s+", " ");
        return GLUED_ADMIN_NUMBER.matcher(unaccented).replaceAll("$1 $2");
    }
}