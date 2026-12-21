
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    // Demo admin credentials
    const adminEmail = "admin@moviehub.com";
    const adminPassword = "Admin@123";

    if (
      email.trim().toLowerCase() === adminEmail &&
      password === adminPassword
    ) {
      const admin = {
        id: 1,
        name: "MovieHub Admin",
        email: adminEmail,
      };

      localStorage.setItem("currentAdmin", JSON.stringify(admin));

      navigate("/admin");
    } else {
      setError("Invalid email or password.");
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <h1>Admin Login</h1>
        <p>Login to manage the Movie Ticket Booking System.</p>

        <form onSubmit={handleLogin}>
          <div className="admin-form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="admin-form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p className="admin-login-error">{error}</p>}

          <button type="submit" className="admin-login-button">
            Login
          </button>
        </form>

        <button
          className="admin-home-button"
          onClick={() => navigate("/")}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

export default AdminLogin;
