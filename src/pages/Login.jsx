
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    // Admin login
    if (
      username.trim().toLowerCase() === "admin@moviehub.com" &&
      password === "Admin@123"
    ) {
      const admin = {
        id: 1,
        name: "MovieHub Admin",
        username: "admin@moviehub.com",
        role: "admin",
      };

      localStorage.setItem("currentAdmin", JSON.stringify(admin));
      localStorage.removeItem("currentCustomer");
      localStorage.removeItem("currentCustomerId");

      navigate("/admin");
      return;
    }

    // Customer login
    let customers = [];

    try {
      customers = JSON.parse(
        localStorage.getItem("customers") || "[]"
      );
    } catch {
      customers = [];
    }

    const customer = customers.find(
      (item) =>
        item.username?.trim().toLowerCase() ===
          username.trim().toLowerCase() &&
        item.password === password
    );

    if (customer) {
      const loggedInCustomer = {
        ...customer,
        role: "customer",
      };

      // Save complete customer session
      localStorage.setItem(
        "currentCustomer",
        JSON.stringify(loggedInCustomer)
      );

      // Save customer ID separately as a backup
      localStorage.setItem(
        "currentCustomerId",
        String(customer.id)
      );

      localStorage.removeItem("currentAdmin");

      navigate("/customer/dashboard");
      return;
    }

    setError("Invalid username or password.");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>MovieHub</h1>
        <h2>Login</h2>

        <form onSubmit={handleLogin}>
          <label>Username</label>

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="login-error">{error}</p>}

          <button type="submit">Login</button>
        </form>

        <p className="login-note">
          New customer?{" "}
          <Link to="/customer/register">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
