
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const admin = JSON.parse(
    localStorage.getItem("currentAdmin") || "null"
  );

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (confirmLogout) {
      localStorage.removeItem("currentAdmin");
      navigate("/admin/login");
    }
  };

  const modules = [
    {
      title: "Movie Management",
      description: "Add, view, update and delete movies.",
      path: "/admin/movies",
      active: true,
    },
    {
      title: "Theatre Management",
      description: "Manage theatre details and locations.",
      path: "/admin/theatres",
      active: true,
    },
    {
      title: "Screen Management",
      description: "Manage screens inside each theatre.",
      path: "/admin/screens",
      active: true,
    },
    {
      title: "Seat Management",
      description:
        "Manage Regular, Premium and Recliner seats with ₹100, ₹200 and ₹300 pricing.",
      path: "/admin/seats",
      active: true,
    },
    {
      title: "Show Management",
      description:
        "Schedule movies, theatres, screens, dates, timings and ticket prices.",
      path: "/admin/shows",
      active: true,
    },
    {
      title: "Booking Management",
      description: "View and manage customer bookings.",
      path: "/admin/bookings",
      active: true,
    },
    {
      title: "Notifications",
      description:
        "View booking confirmations and cancellation alerts.",
      path: "/admin/notifications",
      active: true,
    },
    {
      title: "Reports & Analytics",
      description:
        "View bookings, revenue and performance reports.",
      path: "/admin/reports",
      active: true,
    },
  ];

  return (
    <div className="admin-dashboard">
      <header className="dashboard-header">
        <h1>MovieHub Admin</h1>

        <div className="admin-header-actions">
          <span className="admin-welcome">
            Welcome, {admin?.name || "Admin"}
          </span>

          <Link to="/">Customer Home</Link>

          <button
            className="admin-logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <h2>Admin Dashboard</h2>
        <p>Manage your Movie Ticket Booking System.</p>

        <div className="dashboard-grid">
          {modules.map((module) => {
            const content = (
              <>
                <h3>{module.title}</h3>
                <p>{module.description}</p>

                {!module.active && (
                  <span className="coming-soon">
                    Coming Soon
                  </span>
                )}
              </>
            );

            return module.active ? (
              <Link
                to={module.path}
                className="dashboard-card"
                key={module.title}
              >
                {content}
              </Link>
            ) : (
              <div
                className="dashboard-card disabled-card"
                key={module.title}
              >
                {content}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
