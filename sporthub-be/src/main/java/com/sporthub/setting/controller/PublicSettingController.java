package com.sporthub.setting.controller;

import com.sporthub.setting.service.SystemSettingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
public class PublicSettingController {

    private final SystemSettingService settingService;

    public PublicSettingController(SystemSettingService settingService) {
        this.settingService = settingService;
    }

    @GetMapping("/public")
    public ResponseEntity<Map<String, Object>> getPublicSettings() {
        return ResponseEntity.ok(settingService.getPublicSettings());
    }
}
