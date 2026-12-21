
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";

// Customer Components
import CustomerLogin from "./customer/CustomerLogin";
import CustomerDashboard from "./customer/CustomerDashboard";
import CustomerMovies from "./customer/CustomerMovies";
import CustomerMovieDetails from "./customer/CustomerMovieDetails";
import CustomerTheatreSelection from "./customer/CustomerTheatreSelection";
import CustomerScreenSelection from "./customer/CustomerScreenSelection";
import CustomerShowSelection from "./customer/CustomerShowSelection";
import CustomerSeatSelection from "./customer/CustomerSeatSelection";
import CustomerBookingSummary from "./customer/CustomerBookingSummary";
import CustomerPayment from "./customer/CustomerPayment";
import CustomerMyBookings from "./customer/CustomerMyBookings";
import CustomerBookingDetails from "./customer/CustomerBookingDetails";
import CustomerNotifications from "./customer/CustomerNotifications";

// Admin Components
import AdminDashboard from "./admin/AdminDashboard";
import MovieManagement from "./admin/MovieManagement";
import TheatreManagement from "./admin/TheatreManagement";
import ScreenManagement from "./admin/ScreenManagement";
import SeatManagement from "./admin/SeatManagement";
import MovieShowManagement from "./admin/MovieShowManagement";
import BookingManagement from "./admin/BookingManagement";
import NotificationManagement from "./admin/NotificationManagement";
import ReportsAnalytics from "./admin/ReportsAnalytics";

// Local Storage
import { initializeStorage } from "./utils/storage";

initializeStorage();

function getLoggedInUser(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

// Admin Protected Route
function AdminProtectedRoute() {
  const admin = getLoggedInUser("currentAdmin");

  if (!admin || admin.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        {/* Common Login */}
        <Route path="/login" element={<Login />} />

        {/* Customer Registration */}
        <Route path="/customer/register" element={<CustomerLogin />} />

        <Route
          path="/customer/login"
          element={<Navigate to="/customer/register" replace />}
        />

        {/* Customer Routes - No redirecting route guard */}
        <Route
          path="/customer/dashboard"
          element={<CustomerDashboard />}
        />

        <Route
          path="/customer/movies"
          element={<CustomerMovies />}
        />

        <Route
          path="/customer/movies/:movieId"
          element={<CustomerMovieDetails />}
        />

        <Route
          path="/customer/movies/:movieId/theatres"
          element={<CustomerTheatreSelection />}
        />

        <Route
          path="/customer/theatres/:theatreId/screens/:movieId"
          element={<CustomerScreenSelection />}
        />

        <Route
          path="/customer/theatres/:theatreId/screens/:screenId/shows/:movieId"
          element={<CustomerShowSelection />}
        />

        <Route
          path="/customer/shows/:showId/seats"
          element={<CustomerSeatSelection />}
        />

        <Route
          path="/customer/booking-summary"
          element={<CustomerBookingSummary />}
        />

        <Route
          path="/customer/payment"
          element={<CustomerPayment />}
        />

        <Route
          path="/customer/bookings"
          element={<CustomerMyBookings />}
        />

        <Route
          path="/customer/bookings/:bookingId"
          element={<CustomerBookingDetails />}
        />

        <Route
          path="/customer/notifications"
          element={<CustomerNotifications />}
        />

        {/* Admin Protected Routes */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/movies" element={<MovieManagement />} />
          <Route path="/admin/theatres" element={<TheatreManagement />} />
          <Route path="/admin/screens" element={<ScreenManagement />} />
          <Route path="/admin/seats" element={<SeatManagement />} />
          <Route path="/admin/shows" element={<MovieShowManagement />} />
          <Route path="/admin/bookings" element={<BookingManagement />} />
          <Route path="/admin/notifications" element={<NotificationManagement />} />
          <Route path="/admin/reports" element={<ReportsAnalytics />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
