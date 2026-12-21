
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerShowSelection.css";

function CustomerShowSelection() {
  const navigate = useNavigate();

  const { theatreId, screenId, movieId } = useParams();

  // Read data from Local Storage
  const movies = getData(STORAGE_KEYS.MOVIES);
  const theatres = getData(STORAGE_KEYS.THEATRES);
  const screens = getData(STORAGE_KEYS.SCREENS);
  const shows = getData(STORAGE_KEYS.SHOWS);

  const movie = movies.find(
    (item) => String(item.id) === movieId
  );

  const theatre = theatres.find(
    (item) => String(item.id) === theatreId
  );

  const screen = screens.find(
    (item) =>
      String(item.id) === screenId &&
      String(item.theatreId) === theatreId
  );

  if (!movie || !theatre || !screen) {
    return (
      <div className="show-page">
        <h2>Selection Not Found</h2>
        <button onClick={() => navigate("/customer/movies")}>
          Back to Movies
        </button>
      </div>
    );
  }

  const availableShows = shows
    .filter(
      (show) =>
        String(show.movieId) === movieId &&
        String(show.theatreId) === theatreId &&
        String(show.screenId) === screenId &&
        show.status === "Scheduled"
    )
    .sort((a, b) => {
      const dateComparison = String(a.showDate).localeCompare(
        String(b.showDate)
      );

      if (dateComparison !== 0) return dateComparison;

      return String(a.showTime).localeCompare(
        String(b.showTime)
      );
    });

  function formatDate(dateValue) {
    if (!dateValue) return "Date not available";

    const parts = String(dateValue).split("-");

    if (parts.length !== 3) return dateValue;

    const [year, month, day] = parts;

    return `${day}-${month}-${year}`;
  }

  return (
    <div className="show-page">
      <nav className="show-navbar">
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

      <main className="show-content">
        <button
          className="show-back-button"
          onClick={() =>
            navigate(
              `/customer/theatres/${theatreId}/screens/${movieId}`
            )
          }
        >
          ← Back to Screens
        </button>

        <h1>Select Show</h1>

        <p className="show-subtitle">
          Choose your preferred date and show time.
        </p>

        <div className="show-selection-info">
          <div>
            <span>Movie</span>
            <h3>{movie.title}</h3>
          </div>

          <div>
            <span>Theatre</span>
            <h3>{theatre.name}</h3>
          </div>

          <div>
            <span>Screen</span>
            <h3>{screen.screenName}</h3>
          </div>
        </div>

        {availableShows.length === 0 ? (
          <div className="no-shows">
            <h2>No Shows Available</h2>
            <p>
              No scheduled shows are available for this
              movie and screen.
            </p>
          </div>
        ) : (
          <div className="show-grid">
            {availableShows.map((show) => (
              <div className="show-card" key={show.id}>
                <div className="show-card-icon">🎬</div>

                <h2>{formatDate(show.showDate)}</h2>

                <div className="show-time">
                  {show.showTime}
                </div>

                <p>
                  <strong>Status:</strong>{" "}
                  <span className="show-status">
                    {show.status}
                  </span>
                </p>

                <button
                  onClick={() =>
                    navigate(`/customer/shows/${show.id}/seats`)
                  }
                >
                  Select Show
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default CustomerShowSelection;
