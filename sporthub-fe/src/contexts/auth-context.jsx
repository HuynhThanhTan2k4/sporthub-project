import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, getCurrentUser } from "../services/auth-api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("sporthub_token"));
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  // Khởi tạo trạng thái tải chuẩn xác: chỉ cần tải khi máy thực sự có lưu token
  const [isLoading, setIsLoading] = useState(() => Boolean(localStorage.getItem("sporthub_token")));

  // Hàm đăng xuất định nghĩa trước để tránh Temporal Dead Zone trong effect
  const logout = () => {
    localStorage.removeItem("sporthub_token");
    setToken(null);
    setUser(null);
  };

  // Tự động khôi phục phiên đăng nhập 1 lần khi F5 hoặc mở lại trình duyệt
  useEffect(() => {
    const savedToken = localStorage.getItem("sporthub_token");
    if (!savedToken) return;

    let isCancelled = false;

    getCurrentUser(savedToken)
      .then((userData) => {
        if (isCancelled) return;
        if (userData) {
          setUser(userData);
        } else {
          localStorage.removeItem("sporthub_token");
          setToken(null);
          setUser(null);
        }
      })
      .catch(() => {
        if (isCancelled) return;
        localStorage.removeItem("sporthub_token");
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const login = async (account, password) => {
    const result = await loginUser({ account, password });
    localStorage.setItem("sporthub_token", result.token);
    setToken(result.token);
    setUser(result.user);
    setIsAuthModalOpen(false);
    return result;
  };

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        logout,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth phải được sử dụng bên trong AuthProvider");
  }
  return context;
}
