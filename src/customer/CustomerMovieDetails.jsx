
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerMovieDetails.css";

function CustomerMovieDetails() {
  const navigate = useNavigate();
  const { movieId } = useParams();

  const movies = getData(STORAGE_KEYS.MOVIES);
  const theatres = getData(STORAGE_KEYS.THEATRES);
  const shows = getData(STORAGE_KEYS.SHOWS);

  // Find selected movie
  const movie = movies.find(
    (item) => String(item.id) === String(movieId)
  );

  if (!movie) {
    return (
      <div className="movie-details-page">
        <h2>Movie Not Found</h2>
        <button onClick={() => navigate("/customer/movies")}>
          Back to Movies
        </button>
      </div>
    );
  }

  // Find available scheduled shows
  const availableShows = shows
    .filter(
      (show) =>
        String(show.movieId) === String(movieId) &&
        show.status === "Scheduled"
    )
    .sort((a, b) => {
      const dateComparison = String(a.showDate).localeCompare(
        String(b.showDate)
      );

      if (dateComparison !== 0) {
        return dateComparison;
      }

      return String(a.showTime).localeCompare(
        String(b.showTime)
      );
    });

  // Format date
  function formatDate(dateValue) {
    if (!dateValue) return "Not available";

    const parts = String(dateValue).split("-");

    if (parts.length !== 3) return dateValue;

    const [year, month, day] = parts;

    return `${day}-${month}-${year}`;
  }

  // Navigate directly to the selected show's seats
  function handleSelectShow(showId) {
    navigate(`/customer/shows/${showId}/seats`);
  }

  return (
    <div className="movie-details-page">

      <nav className="details-navbar">
        <h2>MovieHub</h2>

        <div>
          <button onClick={() => navigate("/customer/movies")}>
            Back to Movies
          </button>

          <button onClick={() => navigate("/customer/dashboard")}>
            Dashboard
          </button>
        </div>
      </nav>

      <main className="movie-details-content">

        {/* Movie Information */}
        <section className="movie-information">

          <div className="movie-details-banner">
            <span>{movie.title}</span>
          </div>

          <div className="movie-info">
            <h1>{movie.title}</h1>

            <p>
              <strong>Genre:</strong>{" "}
              {movie.genre || "Not available"}
            </p>

            <p>
              <strong>Language:</strong>{" "}
              {movie.language || "Not available"}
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

            {movie.description && (
              <p className="movie-description">
                {movie.description}
              </p>
            )}
          </div>

        </section>

        {/* Available Shows */}
        <section className="available-shows">

          <h2>Available Theatres & Shows</h2>

          {availableShows.length === 0 ? (
            <div className="no-shows">
              <h3>No Shows Available</h3>

              <p>
                There are currently no scheduled shows for this movie.
              </p>
            </div>
          ) : (

            <div className="show-list">

              {availableShows.map((show) => {

                const theatre = theatres.find(
                  (item) =>
                    String(item.id) === String(show.theatreId)
                );

                return (
                  <div className="show-card" key={show.id}>

                    <div>
                      <h3>
                        {theatre?.name ||
                          "Theatre information unavailable"}
                      </h3>

                      <p>
                        Location:{" "}
                        {theatre?.location || "Not available"}
                      </p>

                      <p>
                        Date: {formatDate(show.showDate)}
                      </p>

                      <p>
                        Time: {show.showTime}
                      </p>
                    </div>

                    <button
                      onClick={() => handleSelectShow(show.id)}
                    >
                      Select Show
                    </button>

                  </div>
                );
              })}

            </div>
          )}

        </section>

      </main>

    </div>
  );
}

export default CustomerMovieDetails;
