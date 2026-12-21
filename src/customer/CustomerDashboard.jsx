
import React from "react";
import { useNavigate, Navigate } from "react-router-dom";
import "./CustomerDashboard.css";

function CustomerDashboard() {
  const navigate = useNavigate();

  let customer = null;

  try {
    customer = JSON.parse(
      localStorage.getItem("currentCustomer") || "null"
    );
  } catch {
    customer = null;
  }

  if (!customer || !customer.id) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem("currentCustomer");
    navigate("/login", { replace: true });
  };

  return (
    <div className="customer-dashboard">
      <nav className="customer-navbar">
        <h2>MovieHub</h2>

        <div className="customer-nav-right">
          <span>{customer.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="customer-dashboard-content">
        <section className="customer-welcome">
          <h1>Welcome, {customer.name}!</h1>
          <p>
            Discover movies and book your favourite seats.
          </p>
        </section>

        <section className="customer-dashboard-cards">
          <div className="customer-card">
            <h2>Browse Movies</h2>
            <p>Explore movies currently available for booking.</p>
            <button onClick={() => navigate("/customer/movies")}>
              Explore Movies
            </button>
          </div>

          <div className="customer-card">
            <h2>My Bookings</h2>
            <p>View your ticket booking history.</p>
            <button onClick={() => navigate("/customer/bookings")}>
              View Bookings
            </button>
          </div>

          <div className="customer-card">
            <h2>Notifications</h2>
            <p>Check your booking updates and notifications.</p>
            <button onClick={() => navigate("/customer/notifications")}>
              View Notifications
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default CustomerDashboard;
