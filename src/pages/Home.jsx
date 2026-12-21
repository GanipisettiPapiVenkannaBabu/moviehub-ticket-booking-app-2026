
import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home-container">

      <header className="home-header">
        <h1>MovieHub</h1>
        <p>Your Movie Ticket Booking Platform</p>
      </header>

      <main className="home-content">

        <h2>Welcome to MovieHub</h2>

        <p>
          Book your favourite movies, select seats and enjoy your
          movie experience.
        </p>

        <div className="home-dashboard-options">

          <div className="home-option-card">

            <h3>MovieHub Login</h3>

            <p>
              Enter your username and password to access MovieHub.
              Admin and Customer accounts use the same login page.
            </p>

            <Link
              to="/login"
              className="home-option-button customer-button"
            >
              Login
            </Link>

          </div>

        </div>

      </main>

      <footer className="home-footer">
        <p>© 2026 MovieHub. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default Home;
