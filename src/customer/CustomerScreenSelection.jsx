
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerScreenSelection.css";

function CustomerScreenSelection() {
  const navigate = useNavigate();
  const { theatreId, movieId } = useParams();

  // Read data from Local Storage
  const movies = getData(STORAGE_KEYS.MOVIES);
  const theatres = getData(STORAGE_KEYS.THEATRES);
  const screens = getData(STORAGE_KEYS.SCREENS);
  const shows = getData(STORAGE_KEYS.SHOWS);

  // Find selected movie
  const movie = movies.find(
    (item) => String(item.id) === movieId
  );

  // Find selected theatre
  const theatre = theatres.find(
    (item) => String(item.id) === theatreId
  );

  // Validate movie and theatre
  if (!movie || !theatre) {
    return (
      <div className="screen-page">
        <h2>Movie or Theatre Not Found</h2>

        <button onClick={() => navigate("/customer/movies")}>
          Back to Movies
        </button>
      </div>
    );
  }

  // Get scheduled shows for the selected movie and theatre
  const availableShows = shows.filter(
    (show) =>
      String(show.movieId) === movieId &&
      String(show.theatreId) === theatreId &&
      show.status === "Scheduled"
  );

  // Find screen IDs that have matching scheduled shows
  const availableScreenIds = [
    ...new Set(
      availableShows.map((show) => String(show.screenId))
    ),
  ];

  // Display only screens belonging to this theatre
  // and having scheduled shows for this movie
  const availableScreens = screens.filter(
    (screen) =>
      String(screen.theatreId) === theatreId &&
      availableScreenIds.includes(String(screen.id))
  );

  return (
    <div className="screen-page">

      {/* Navbar */}
      <nav className="screen-navbar">
        <h2>MovieHub</h2>

        <div>
          <button
            onClick={() => navigate("/customer/movies")}
          >
            Movies
          </button>

          <button
            onClick={() => navigate("/customer/dashboard")}
          >
            Dashboard
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="screen-content">

        {/* Back Button */}
        <button
          className="screen-back-button"
          onClick={() =>
            navigate(`/customer/movies/${movieId}/theatres`)
          }
        >
          ← Back to Theatres
        </button>

        <h1>Select Screen</h1>

        <p className="screen-subtitle">
          Choose a screen to watch your selected movie.
        </p>

        {/* Selected Movie and Theatre */}
        <div className="screen-selection-info">

          <div>
            <span>Movie</span>
            <h3>{movie.title}</h3>
          </div>

          <div>
            <span>Theatre</span>
            <h3>{theatre.name}</h3>
          </div>

        </div>

        {/* Available Screens */}
        {availableScreens.length === 0 ? (
          <div className="no-screens">
            <h2>No Screens Available</h2>

            <p>
              No scheduled screens are currently available
              for this movie in this theatre.
            </p>
          </div>
        ) : (
          <div className="screen-grid">

            {availableScreens.map((screen) => {
              const screenShows = availableShows.filter(
                (show) =>
                  String(show.screenId) === String(screen.id)
              );

              return (
                <div
                  className="screen-card"
                  key={screen.id}
                >
                  <div className="screen-icon">
                    🎥
                  </div>

                  <h2>{screen.screenName}</h2>

                  <p>
                    <strong>Total Seats:</strong>{" "}
                    {screen.totalSeats}
                  </p>

                  <p>
                    <strong>Available Shows:</strong>{" "}
                    {screenShows.length}
                  </p>

                  <button
                    onClick={() =>
                      navigate(
                        `/customer/theatres/${theatreId}/screens/${screen.id}/shows/${movieId}`
                      )
                    }
                  >
                    Select Screen
                  </button>

                </div>
              );
            })}

          </div>
        )}

      </main>
    </div>
  );
}

export default CustomerScreenSelection;
