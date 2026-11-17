package com.sporthub.auth.dto;

import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    @NotBlank(message = "Vui lòng nhập tên đăng nhập hoặc số điện thoại.")
    private String account;

    @NotBlank(message = "Vui lòng nhập mật khẩu.")
    private String password;

    public String getAccount() {
        return account;
    }

    public void setAccount(String account) {
        this.account = account;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
