package com.sporthub.user.service;

import com.sporthub.user.dto.UserResponse;
import com.sporthub.user.entity.User;
import com.sporthub.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // ===== 1. LẤY THÔNG TIN NGƯỜI DÙNG HIỆN TẠI =====
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new SecurityException("Tài khoản không còn tồn tại."));

        if (!"ACTIVE".equals(user.getStatus())) {
            throw new SecurityException("Tài khoản không thể sử dụng.");
        }

        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getPhone(),
                user.getEmail(),
                user.getRole());
    }

    // Sau này các hàm: updateProfile, changeAvatar, changePassword, toggleStatus...
    // sẽ thêm tại đây
}
