
import React, { useState } from "react";
import { Link } from "react-router-dom";

import {
  getData,
  saveData,
  STORAGE_KEYS,
} from "../utils/storage";

import "./MovieManagement.css";

function MovieManagement() {
  const [movies, setMovies] = useState(() =>
    getData(STORAGE_KEYS.MOVIES)
  );

  const emptyForm = {
    title: "",
    language: "",
    genre: "",
    duration: "",
    rating: "",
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

  // Create notification for all registered customers
  function sendMovieNotification(movie) {
    const customers = getData(STORAGE_KEYS.CUSTOMERS);
    const notifications = getData(STORAGE_KEYS.NOTIFICATIONS);

    if (customers.length === 0) return;

    const createdAt = new Date().toISOString();

    const newNotifications = customers.map((customer) => ({
      id: `${Date.now()}-${customer.id}`,
      customerId: customer.id,
      title: "New Movie Added!",
      message: `${movie.title} is now available on MovieHub. Language: ${movie.language}. Genre: ${movie.genre}. Visit MovieHub to check the available shows.`,
      type: "Movie Update",
      createdAt,
      isRead: false,
    }));

    saveData(
      STORAGE_KEYS.NOTIFICATIONS,
      [...notifications, ...newNotifications]
    );
  }

  // Add or update movie
  function handleSubmit(e) {
    e.preventDefault();

    const title = form.title.trim();
    const language = form.language.trim();
    const genre = form.genre.trim();

    const duration = Number(form.duration);
    const rating = Number(form.rating);

    if (
      !title ||
      !language ||
      !genre ||
      !form.duration ||
      !form.rating
    ) {
      alert("Please fill in all fields.");
      return;
    }

    if (!Number.isInteger(duration) || duration <= 0) {
      alert("Duration must be a positive whole number.");
      return;
    }

    if (
      !Number.isFinite(rating) ||
      rating < 0 ||
      rating > 10
    ) {
      alert("Rating must be between 0 and 10.");
      return;
    }

    const duplicateMovie = movies.find(
      (movie) =>
        String(movie.id) !== String(editId) &&
        (movie.title || movie.name || "")
          .trim()
          .toLowerCase() === title.toLowerCase() &&
        (movie.language || "")
          .trim()
          .toLowerCase() === language.toLowerCase()
    );

    if (duplicateMovie) {
      alert("This movie already exists in the same language.");
      return;
    }

    let updatedMovies;

    if (editId !== null) {
      updatedMovies = movies.map((movie) =>
        String(movie.id) === String(editId)
          ? {
              ...movie,
              title,
              language,
              genre,
              duration,
              rating,
            }
          : movie
      );
    } else {
      const newMovie = {
        id: Date.now(),
        title,
        language,
        genre,
        duration,
        rating,
      };

      updatedMovies = [...movies, newMovie];

      // Send notification only when a new movie is added
      sendMovieNotification(newMovie);
    }

    saveData(STORAGE_KEYS.MOVIES, updatedMovies);

    setMovies(updatedMovies);
    setForm(emptyForm);
    setEditId(null);

    alert(
      editId !== null
        ? "Movie updated successfully!"
        : "Movie added successfully! Customer notifications created."
    );
  }

  // Edit movie
  function handleEdit(movie) {
    setEditId(movie.id);

    setForm({
      title: movie.title || movie.name || "",
      language: movie.language || "",
      genre: movie.genre || "",
      duration: String(movie.duration || ""),
      rating: String(movie.rating ?? ""),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Delete movie
  function handleDelete(id) {
    const movieHasShows = getData(STORAGE_KEYS.SHOWS).some(
      (show) => String(show.movieId) === String(id)
    );

    if (movieHasShows) {
      alert(
        "This movie is linked to existing shows. Cancel or remove those shows before deleting this movie."
      );
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this movie?"
    );

    if (!confirmDelete) return;

    const updatedMovies = movies.filter(
      (movie) => String(movie.id) !== String(id)
    );

    saveData(STORAGE_KEYS.MOVIES, updatedMovies);
    setMovies(updatedMovies);

    if (String(editId) === String(id)) {
      setEditId(null);
      setForm(emptyForm);
    }

    alert("Movie deleted successfully!");
  }

  function handleCancel() {
    setEditId(null);
    setForm(emptyForm);
  }

  return (
    <div className="movie-management">
      <header className="admin-header">
        <h1>MovieHub Admin</h1>
        <Link to="/admin">Back to Dashboard</Link>
      </header>

      <main className="admin-content">
        <h2>Movie Management</h2>

        <p className="admin-description">
          Add, view, update and delete movies.
          All movie details are stored in Local Storage.
        </p>

        <section className="movie-form-section">
          <h3>
            {editId !== null ? "Update Movie" : "Add New Movie"}
          </h3>

          <form onSubmit={handleSubmit} className="movie-form">
            <div className="form-group">
              <label>Movie Name</label>
              <input
                type="text"
                name="title"
                placeholder="Enter movie name"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Language</label>
              <input
                type="text"
                name="language"
                placeholder="Example: Telugu"
                value={form.language}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Genre</label>
              <input
                type="text"
                name="genre"
                placeholder="Example: Action"
                value={form.genre}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Duration (minutes)</label>
              <input
                type="number"
                name="duration"
                placeholder="Example: 180"
                min="1"
                step="1"
                value={form.duration}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Rating (out of 10)</label>
              <input
                type="number"
                name="rating"
                placeholder="Example: 8.5"
                min="0"
                max="10"
                step="0.1"
                value={form.rating}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="save-movie-btn">
                {editId !== null ? "Update Movie" : "Add Movie"}
              </button>

              {editId !== null && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="movie-table-section">
          <h3>All Movies ({movies.length})</h3>

          {movies.length === 0 ? (
            <p>No movies available. Add your first movie above.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Movie</th>
                    <th>Language</th>
                    <th>Genre</th>
                    <th>Duration</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {movies.map((movie) => (
                    <tr key={movie.id}>
                      <td>{movie.title || movie.name}</td>
                      <td>{movie.language}</td>
                      <td>{movie.genre}</td>
                      <td>{movie.duration} min</td>
                      <td>{movie.rating}/10</td>

                      <td>
                        <div className="table-actions">
                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(movie)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(movie.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default MovieManagement;
