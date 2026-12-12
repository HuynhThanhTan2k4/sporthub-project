import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import MainLayout from "./layouts/main-layout";
import HomePage from "./pages/home/home";
import SearchResultsPage from "./pages/search-results/search-results";
import FieldDetailPage from "./pages/field-detail/field-detail";
import BookingPage from "./pages/booking/booking";
import { AuthProvider } from "./contexts/auth-context";

function ScrollToLocation() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <AuthProvider>
      <ScrollToLocation />
      <MainLayout>
          <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/fields" element={<SearchResultsPage />} />
          <Route path="/fields/:id" element={<FieldDetailPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </MainLayout>
    </AuthProvider>
  );
}

export default App;