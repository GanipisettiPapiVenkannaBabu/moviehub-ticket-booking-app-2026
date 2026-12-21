
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  getData,
  saveData,
  STORAGE_KEYS,
} from "../utils/storage";
import "./MovieShowManagement.css";

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function isValidTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function MovieShowManagement() {
  const [movies] = useState(() =>
    getData(STORAGE_KEYS.MOVIES)
  );

  const [theatres] = useState(() =>
    getData(STORAGE_KEYS.THEATRES)
  );

  const [screens] = useState(() =>
    getData(STORAGE_KEYS.SCREENS)
  );

  const [shows, setShows] = useState(() =>
    getData(STORAGE_KEYS.SHOWS)
  );

  const [bookings] = useState(() =>
    getData(STORAGE_KEYS.BOOKINGS)
  );

  const [activeSection, setActiveSection] = useState("");

  const emptyForm = {
    movieId: "",
    screenId: "",
    showDate: "",
    numberOfShows: "1",
    showTimes: [""],
  };

  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Update the number of show-time inputs
  function handleNumberOfShows(e) {
    const count = Math.max(
      1,
      Math.min(20, Number(e.target.value) || 1)
    );

    setForm((previous) => ({
      ...previous,
      numberOfShows: String(count),
      showTimes: Array.from(
        { length: count },
        (_, index) => previous.showTimes[index] || ""
      ),
    }));
  }

  // Update an individual show time
  function handleTimeChange(index, value) {
    setForm((previous) => {
      const updatedTimes = [...previous.showTimes];
      updatedTimes[index] = value;

      return {
        ...previous,
        showTimes: updatedTimes,
      };
    });
  }

  function openSection(section) {
    setActiveSection(section);
    setForm(emptyForm);
    setEditId(null);
  }

  function getMovieName(movieId) {
    const movie = movies.find(
      (item) => String(item.id) === String(movieId)
    );

    return movie
      ? movie.title || movie.name
      : "Movie not found";
  }

  function getScreen(screenId) {
    return screens.find(
      (item) => String(item.id) === String(screenId)
    );
  }

  function getTheatreName(screenId) {
    const screen = getScreen(screenId);

    if (!screen) return "Theatre not found";

    const theatre = theatres.find(
      (item) => String(item.id) === String(screen.theatreId)
    );

    return theatre ? theatre.name : "Theatre not found";
  }

  function getScreenName(screenId) {
    const screen = getScreen(screenId);

    return screen
      ? screen.screenName
      : "Screen not found";
  }

  function isDuplicateShow(
    screenId,
    showDate,
    showTime,
    currentId = null,
    existingShows = shows
  ) {
    return existingShows.some(
      (show) =>
        String(show.screenId) === String(screenId) &&
        show.showDate === showDate &&
        show.showTime === showTime &&
        String(show.id) !== String(currentId)
    );
  }

  // ADD OR UPDATE SHOW
  function handleSubmit(e) {
    e.preventDefault();

    if (
      !form.movieId ||
      !form.screenId ||
      !form.showDate
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    const selectedMovie = movies.find(
      (movie) =>
        String(movie.id) === String(form.movieId)
    );

    if (!selectedMovie) {
      alert("Please select a valid movie.");
      return;
    }

    const selectedScreen = getScreen(form.screenId);

    if (!selectedScreen) {
      alert("Please select a valid screen.");
      return;
    }

    if (!isValidDate(form.showDate)) {
      alert("Please enter a valid show date.");
      return;
    }

    // UPDATE EXISTING SHOW
    if (editId !== null) {
      const showTime = form.showTimes[0];

      if (!showTime || !isValidTime(showTime)) {
        alert("Please enter a valid show time.");
        return;
      }

      if (
        isDuplicateShow(
          form.screenId,
          form.showDate,
          showTime,
          editId
        )
      ) {
        alert("A show already exists at this date and time.");
        return;
      }

      const updatedShows = shows.map((show) =>
        String(show.id) === String(editId)
          ? {
              ...show,
              showDate: form.showDate,
              showTime,
            }
          : show
      );

      setShows(updatedShows);
      saveData(STORAGE_KEYS.SHOWS, updatedShows);

      setForm(emptyForm);
      setEditId(null);
      setActiveSection("view");

      alert("Movie show updated successfully!");
      return;
    }

    // ADD MULTIPLE SHOWS
    const numberOfShows = Number(form.numberOfShows);

    if (
      !Number.isInteger(numberOfShows) ||
      numberOfShows < 1 ||
      numberOfShows > 20
    ) {
      alert("Number of shows must be between 1 and 20.");
      return;
    }

    if (form.showTimes.length !== numberOfShows) {
      alert("Please enter all show timings.");
      return;
    }

    const enteredTimes = form.showTimes.map((time) =>
      time.trim()
    );

    for (const time of enteredTimes) {
      if (!time || !isValidTime(time)) {
        alert("Please enter a valid time for every show.");
        return;
      }
    }

    // Prevent duplicate timings in this form
    const uniqueTimes = new Set(enteredTimes);

    if (uniqueTimes.size !== enteredTimes.length) {
      alert("Duplicate show timings are not allowed.");
      return;
    }

    // Check existing shows
    for (const time of enteredTimes) {
      if (
        isDuplicateShow(
          form.screenId,
          form.showDate,
          time
        )
      ) {
        alert(
          `A show already exists at ${time} on this screen and date.`
        );
        return;
      }
    }

    const nextId =
      shows.length > 0
        ? Math.max(
            ...shows.map(
              (show) => Number(show.id) || 0
            )
          ) + 1
        : 1;

    const newShows = enteredTimes.map((time, index) => ({
      id: nextId + index,
      movieId: form.movieId,
      theatreId: selectedScreen.theatreId,
      screenId: form.screenId,
      showDate: form.showDate,
      showTime: time,
      status: "Scheduled",
    }));

    const updatedShows = [...shows, ...newShows];

    setShows(updatedShows);
    saveData(STORAGE_KEYS.SHOWS, updatedShows);

    setForm(emptyForm);
    setActiveSection("view");

    alert(`${newShows.length} movie show(s) added successfully!`);
  }

  // SELECT SHOW FOR UPDATE
  function handleEdit(show) {
    setEditId(show.id);

    setForm({
      movieId: String(show.movieId),
      screenId: String(show.screenId),
      showDate: show.showDate,
      numberOfShows: "1",
      showTimes: [show.showTime],
    });
  }

  // DELETE SHOW
  function handleDelete(id) {
    const hasBookings = bookings.some(
      (booking) =>
        String(booking.showId) === String(id)
    );

    if (hasBookings) {
      alert(
        "This show cannot be deleted because booking records exist for it."
      );
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this movie show?"
    );

    if (!confirmDelete) return;

    const updatedShows = shows.filter(
      (show) => String(show.id) !== String(id)
    );

    setShows(updatedShows);
    saveData(STORAGE_KEYS.SHOWS, updatedShows);

    alert("Movie show deleted successfully!");
  }

  function handleCancel() {
    setEditId(null);
    setForm(emptyForm);
  }

  return (
    <div className="show-management">
      <header className="show-header">
        <h1>MovieHub Admin</h1>
        <Link to="/admin">Back to Dashboard</Link>
      </header>

      <main className="show-content">
        <h2>Movie Show Management</h2>
        <p>Manage movies, screens, show dates and timings.</p>

        <div className="show-menu">
          <button onClick={() => openSection("add")}>
            Add Movie Shows
          </button>

          <button onClick={() => openSection("view")}>
            View Movie Shows
          </button>

          <button onClick={() => openSection("update")}>
            Update Movie Show
          </button>

          <button onClick={() => openSection("delete")}>
            Delete Movie Show
          </button>
        </div>

        {/* ADD SHOWS */}

        {activeSection === "add" && (
          <section className="show-panel">
            <h3>Add Movie Shows</h3>

            {movies.length === 0 || screens.length === 0 ? (
              <p>Please add movies and screens first.</p>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="show-form"
              >
                <div className="form-group">
                  <label>Select Movie</label>
                  <select
                    name="movieId"
                    value={form.movieId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choose a movie</option>
                    {movies.map((movie) => (
                      <option key={movie.id} value={movie.id}>
                        {movie.title || movie.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Select Screen</label>
                  <select
                    name="screenId"
                    value={form.screenId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choose a screen</option>
                    {screens.map((screen) => (
                      <option key={screen.id} value={screen.id}>
                        {getTheatreName(screen.id)} -{" "}
                        {screen.screenName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Show Date</label>
                  <input
                    type="date"
                    name="showDate"
                    value={form.showDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Number of Shows</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={form.numberOfShows}
                    onChange={handleNumberOfShows}
                    required
                  />
                </div>

                <div className="form-group show-times-group">
                  <label>Show Timings</label>

                  <div className="show-times-grid">
                    {form.showTimes.map((time, index) => (
                      <div
                        className="form-group"
                        key={index}
                      >
                        <label>Show {index + 1} Time</label>
                        <input
                          type="time"
                          value={time}
                          onChange={(e) =>
                            handleTimeChange(
                              index,
                              e.target.value
                            )
                          }
                          required
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="show-actions">
                  <button
                    type="submit"
                    className="show-primary-btn"
                  >
                    Add {form.numberOfShows} Show(s)
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {/* VIEW SHOWS */}

        {activeSection === "view" && (
          <section className="show-panel">
            <h3>All Movie Shows ({shows.length})</h3>

            {shows.length === 0 ? (
              <p>No movie shows available.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Show ID</th>
                      <th>Movie</th>
                      <th>Theatre</th>
                      <th>Screen</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {shows.map((show) => (
                      <tr key={show.id}>
                        <td>{show.id}</td>
                        <td>{getMovieName(show.movieId)}</td>
                        <td>{getTheatreName(show.screenId)}</td>
                        <td>{getScreenName(show.screenId)}</td>
                        <td>{show.showDate}</td>
                        <td>{show.showTime}</td>
                        <td>{show.status || "Scheduled"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* UPDATE SHOW */}

        {activeSection === "update" && (
          <section className="show-panel">
            <h3>Update Movie Show</h3>

            {editId === null ? (
              shows.length === 0 ? (
                <p>No movie shows available to update.</p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Movie</th>
                        <th>Screen</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {shows.map((show) => (
                        <tr key={show.id}>
                          <td>{show.id}</td>
                          <td>{getMovieName(show.movieId)}</td>
                          <td>{getScreenName(show.screenId)}</td>
                          <td>{show.showDate}</td>
                          <td>{show.showTime}</td>
                          <td>
                            <button
                              className="show-edit-btn"
                              onClick={() => handleEdit(show)}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (
              <form
                onSubmit={handleSubmit}
                className="show-form"
              >
                <div className="form-group">
                  <label>Movie</label>
                  <input
                    value={getMovieName(form.movieId)}
                    readOnly
                  />
                </div>

                <div className="form-group">
                  <label>Screen</label>
                  <input
                    value={getScreenName(form.screenId)}
                    readOnly
                  />
                </div>

                <div className="form-group">
                  <label>Show Date</label>
                  <input
                    type="date"
                    name="showDate"
                    value={form.showDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Show Time</label>
                  <input
                    type="time"
                    value={form.showTimes[0]}
                    onChange={(e) =>
                      handleTimeChange(0, e.target.value)
                    }
                    required
                  />
                </div>

                <div className="show-actions">
                  <button
                    type="submit"
                    className="show-primary-btn"
                  >
                    Update Movie Show
                  </button>

                  <button
                    type="button"
                    className="show-cancel-btn"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {/* DELETE SHOWS */}

        {activeSection === "delete" && (
          <section className="show-panel">
            <h3>Delete Movie Show</h3>

            {shows.length === 0 ? (
              <p>No movie shows available to delete.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Movie</th>
                      <th>Theatre</th>
                      <th>Screen</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {shows.map((show) => (
                      <tr key={show.id}>
                        <td>{show.id}</td>
                        <td>{getMovieName(show.movieId)}</td>
                        <td>{getTheatreName(show.screenId)}</td>
                        <td>{getScreenName(show.screenId)}</td>
                        <td>{show.showDate}</td>
                        <td>{show.showTime}</td>
                        <td>
                          <button
                            className="show-delete-btn"
                            onClick={() =>
                              handleDelete(show.id)
                            }
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default MovieShowManagement;
