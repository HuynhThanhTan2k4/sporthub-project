package com.sporthub.media.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/media")
public class MediaUploadController {

    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "image/png", "image/jpeg", "image/webp", "image/svg+xml"
    );
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            ".png", ".jpg", ".jpeg", ".webp", ".svg"
    );

    private final Path fieldsUploadDir;

    public MediaUploadController(@Value("${sporthub.upload.dir:uploads}") String uploadDir) {
        this.fieldsUploadDir = Paths.get(uploadDir).toAbsolutePath().normalize().resolve("fields");
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadFieldImage(@RequestParam("file") MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng chọn tệp ảnh để tải lên.");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("Kích thước ảnh tối đa là 5MB.");
        }

        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        String originalName = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().trim();
        int dotIdx = originalName.lastIndexOf('.');
        String ext = dotIdx >= 0 ? originalName.substring(dotIdx).toLowerCase(Locale.ROOT) : "";

        if (!ALLOWED_MIME_TYPES.contains(contentType) || !ALLOWED_EXTENSIONS.contains(ext)) {
            throw new IllegalArgumentException("Chỉ hỗ trợ tệp ảnh định dạng PNG, JPG, WEBP hoặc SVG.");
        }

        Files.createDirectories(fieldsUploadDir);
        String fileName = UUID.randomUUID() + ext;
        Path target = fieldsUploadDir.resolve(fileName).normalize();
        if (!target.startsWith(fieldsUploadDir)) {
            throw new IllegalArgumentException("Tên tệp không hợp lệ.");
        }

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "url", "/uploads/fields/" + fileName,
                "fileName", fileName
        ));
    }
}
