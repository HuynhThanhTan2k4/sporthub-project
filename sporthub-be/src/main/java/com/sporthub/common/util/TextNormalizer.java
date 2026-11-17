package com.sporthub.common.util;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

public final class TextNormalizer {

    private static final Pattern COMBINING_MARKS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");

    private TextNormalizer() {}

    // ===== CHUẨN HÓA CHUỖI TIẾNG VIỆT: BỎ DẤU, CHUYỂN CHỮ THƯỜNG =====
    public static String normalize(String input) {
        if (input == null) {
            return "";
        }
        String trimmed = input.trim().toLowerCase(Locale.ROOT);
        String decomposed = Normalizer.normalize(trimmed, Normalizer.Form.NFD);
        return COMBINING_MARKS.matcher(decomposed)
                .replaceAll("")
                .replace('đ', 'd');
    }
}