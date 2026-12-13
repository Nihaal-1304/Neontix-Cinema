import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import MoviesHome from "./pages/MoviesHome";
import MovieDetails from "./pages/MovieDetails";
import SeatSelection from "./pages/SeatSelection";
import MobileTicket from "./pages/MobileTicket";
import BookingHistory from "./pages/BookingHistory";
import CustomerLogin from "./pages/CustomerLogin";
import CustomerRegister from "./pages/CustomerRegister";
import AdminLogin from "./pages/AdminLogin";
import AdminMovies from "./pages/AdminMovies";
import AdminSchedule from "./pages/AdminSchedule";

import { BookingProvider } from "./context/BookingContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import "./styles/global.css";
import "./styles/App.css";

function ProtectedRoute({ children, requiredRole = "CUSTOMER" }) {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to={requiredRole === "ADMIN" ? "/admin/login" : "/login"} replace />;
  }
  if (user?.role !== requiredRole) {
    return <Navigate to={user?.role === "ADMIN" ? "/admin/movies" : "/"} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<MoviesHome />} />
      <Route path="/movie" element={<MovieDetails />} />
      <Route path="/seats" element={<ProtectedRoute><SeatSelection /></ProtectedRoute>} />
      <Route path="/ticket" element={<ProtectedRoute><MobileTicket /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><BookingHistory /></ProtectedRoute>} />
      <Route path="/login" element={<CustomerLogin />} />
      <Route path="/register" element={<CustomerRegister />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/movies" element={<ProtectedRoute requiredRole="ADMIN"><AdminMovies /></ProtectedRoute>} />
      <Route path="/admin/schedule" element={<ProtectedRoute requiredRole="ADMIN"><AdminSchedule /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <BrowserRouter><AppRoutes /></BrowserRouter>
      </BookingProvider>
    </AuthProvider>
  );
}

export default App;
