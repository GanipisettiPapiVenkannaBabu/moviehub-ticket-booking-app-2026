
import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerTheatreSelection.css";

function CustomerTheatreSelection() {
  const navigate = useNavigate();
  const { movieId } = useParams();

  const customer = JSON.parse(
    localStorage.getItem("currentCustomer") || "null"
  );

  useEffect(() => {
    if (!customer) {
      navigate("/customer/login");
    }
  }, [customer, navigate]);

  if (!customer) return null;

  const movies = getData(STORAGE_KEYS.MOVIES);
  const theatres = getData(STORAGE_KEYS.THEATRES);
  const shows = getData(STORAGE_KEYS.SHOWS);

  const movie = movies.find(
    (item) => String(item.id) === movieId
  );

  if (!movie) {
    return (
      <div className="theatre-page">
        <h2>Movie Not Found</h2>
        <button onClick={() => navigate("/customer/movies")}>
          Back to Movies
        </button>
      </div>
    );
  }

  // Find theatres having scheduled shows for this movie
  const availableShows = shows.filter(
    (show) =>
      String(show.movieId) === movieId &&
      show.status === "Scheduled"
  );

  // Get unique theatres from available shows
  const availableTheatreIds = [
    ...new Set(
      availableShows.map((show) => String(show.theatreId))
    ),
  ];

  const availableTheatres = theatres.filter(
    (theatre) =>
      availableTheatreIds.includes(String(theatre.id))
  );

  return (
    <div className="theatre-page">

      <nav className="theatre-navbar">
        <h2>MovieHub</h2>

        <div>
          <button onClick={() => navigate("/customer/movies")}>
            Movies
          </button>

          <button onClick={() => navigate("/customer/dashboard")}>
            Dashboard
          </button>
        </div>
      </nav>

      <main className="theatre-content">

        <h1>Select Theatre</h1>

        <p className="theatre-subtitle">
          Choose a theatre to watch {movie.title}.
        </p>

        <div className="selected-movie-info">
          <h2>{movie.title}</h2>
          <p>
            {movie.genre} | {movie.language}
          </p>
        </div>

        {availableTheatres.length === 0 ? (

          <div className="no-theatres">
            <h2>No Theatres Available</h2>
            <p>
              No scheduled shows are currently available
              for this movie.
            </p>
          </div>

        ) : (

          <div className="theatre-grid">

            {availableTheatres.map((theatre) => {

              const theatreShows = availableShows.filter(
                (show) =>
                  String(show.theatreId) === String(theatre.id)
              );

              return (
                <div className="theatre-card" key={theatre.id}>

                  <div className="theatre-card-icon">
                    <span>🎬</span>
                  </div>

                  <div className="theatre-card-details">

                    <h2>{theatre.name}</h2>

                    <p>
                      <strong>Location:</strong>{" "}
                      {theatre.location || "Not available"}
                    </p>

                    <p>
                      <strong>Available Shows:</strong>{" "}
                      {theatreShows.length}
                    </p>

                    <button
                      onClick={() =>
                        navigate(
                          `/customer/theatres/${theatre.id}/screens/${movieId}`
                        )
                      }
                    >
                      Select Theatre
                    </button>

                  </div>

                </div>
              );
            })}

          </div>

        )}

      </main>
    </div>
  );
}

export default CustomerTheatreSelection;
