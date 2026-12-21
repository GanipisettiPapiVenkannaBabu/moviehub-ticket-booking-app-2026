
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerMovies.css";

function CustomerMovies() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const customer = JSON.parse(
    localStorage.getItem("currentCustomer")
  );

  const movies = getData(STORAGE_KEYS.MOVIES);

  if (!customer) {
    navigate("/customer/login");
    return null;
  }

  const filteredMovies = movies.filter((movie) => {
    const searchText = search.toLowerCase();

    return (
      movie.title?.toLowerCase().includes(searchText) ||
      movie.genre?.toLowerCase().includes(searchText) ||
      movie.language?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="customer-movies-page">

      <nav className="movies-navbar">
        <h2>MovieHub</h2>

        <div className="movies-nav-links">
          <button onClick={() => navigate("/customer/dashboard")}>
            Dashboard
          </button>

          <button
            onClick={() => {
              localStorage.removeItem("currentCustomer");
              navigate("/customer/login");
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="movies-content">

        <div className="movies-heading">
          <h1>Explore Movies</h1>
          <p>Choose your favourite movie and get ready to book tickets.</p>
        </div>

        <div className="movie-search">
          <input
            type="text"
            placeholder="Search by movie name, genre or language..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filteredMovies.length === 0 ? (
          <div className="no-movies">
            <h2>No Movies Found</h2>
            <p>
              {movies.length === 0
                ? "No movies have been added by Admin yet."
                : "Try searching with a different movie name or genre."}
            </p>
          </div>
        ) : (

          <div className="customer-movie-grid">

            {filteredMovies.map((movie) => (

              <div className="customer-movie-card" key={movie.id}>

                <div className="movie-card-banner">
                  <span>MovieHub</span>
                </div>

                <div className="movie-card-details">

                  <h2>{movie.title}</h2>

                  <p>
                    <strong>Genre:</strong> {movie.genre || "Not available"}
                  </p>

                  <p>
                    <strong>Language:</strong> {movie.language || "Not available"}
                  </p>

                  <p>
                    <strong>Duration:</strong>{" "}
                    {movie.duration
                      ? `${movie.duration} minutes`
                      : "Not available"}
                  </p>

                  <p>
                    <strong>Rating:</strong>{" "}
                    {movie.rating ?? "Not available"}
                  </p>

                  <button
                    onClick={() =>
                      navigate(`/customer/movies/${movie.id}`)
                    }
                  >
                    View Details
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </main>

    </div>
  );
}

export default CustomerMovies;
