
import React, { useState } from "react";
import {
  getData,
  saveData,
  STORAGE_KEYS,
} from "../utils/storage";

import "./ScreenManagement.css";

function ScreenManagement() {
  const [theatres] = useState(() =>
    getData(STORAGE_KEYS.THEATRES)
  );

  const [screens, setScreens] = useState(() =>
    getData(STORAGE_KEYS.SCREENS)
  );

  const emptyForm = {
    theatreId: "",
    screenName: "",
    totalSeats: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!form.theatreId || !form.screenName.trim() || !form.totalSeats) {
      alert("Please fill in all fields.");
      return;
    }

    const totalSeats = Number(form.totalSeats);

    if (!Number.isInteger(totalSeats) || totalSeats <= 0) {
      alert("Enter a valid number of seats.");
      return;
    }

    const duplicate = screens.some(
      (screen) =>
        String(screen.theatreId) === String(form.theatreId) &&
        screen.screenName.trim().toLowerCase() ===
          form.screenName.trim().toLowerCase() &&
        screen.id !== editId
    );

    if (duplicate) {
      alert("This screen name already exists in the selected theatre.");
      return;
    }

    const updatedScreens =
      editId !== null
        ? screens.map((screen) =>
            screen.id === editId
              ? { ...screen, ...form, totalSeats }
              : screen
          )
        : [
            ...screens,
            {
              id: Date.now(),
              ...form,
              totalSeats,
            },
          ];

    setScreens(updatedScreens);
    saveData(STORAGE_KEYS.SCREENS, updatedScreens);

    setForm(emptyForm);
    setEditId(null);

    alert(editId !== null ? "Screen updated!" : "Screen added!");
  }

  function handleEdit(screen) {
    setEditId(screen.id);

    setForm({
      theatreId: String(screen.theatreId),
      screenName: screen.screenName,
      totalSeats: String(screen.totalSeats),
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this screen?"
    );

    if (!confirmDelete) return;

    const updatedScreens = screens.filter(
      (screen) => screen.id !== id
    );

    setScreens(updatedScreens);
    saveData(STORAGE_KEYS.SCREENS, updatedScreens);

    if (editId === id) {
      setEditId(null);
      setForm(emptyForm);
    }
  }

  function handleCancel() {
    setEditId(null);
    setForm(emptyForm);
  }

  function getTheatreName(theatreId) {
    const theatre = theatres.find(
      (item) => String(item.id) === String(theatreId)
    );

    return theatre ? theatre.name : "Theatre not found";
  }

  return (
    <div className="screen-management">
      <header className="screen-header">
        <h1>MovieHub Admin</h1>
        <a href="/admin">Back to Dashboard</a>
      </header>

      <main className="screen-content">
        <h2>Screen Management</h2>
        <p>Manage screens belonging to each theatre.</p>

        <section className="screen-form-section">
          <h3>{editId !== null ? "Update Screen" : "Add New Screen"}</h3>

          {theatres.length === 0 ? (
            <p>Please add a theatre before creating screens.</p>
          ) : (
            <form onSubmit={handleSubmit} className="screen-form">
              <div className="form-group">
                <label>Select Theatre</label>
                <select
                  name="theatreId"
                  value={form.theatreId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a theatre</option>

                  {theatres.map((theatre) => (
                    <option key={theatre.id} value={theatre.id}>
                      {theatre.name} - {theatre.location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Screen Name</label>
                <input
                  type="text"
                  name="screenName"
                  value={form.screenName}
                  onChange={handleChange}
                  placeholder="Example: Screen 1"
                  required
                />
              </div>

              <div className="form-group">
                <label>Total Seats</label>
                <input
                  type="number"
                  name="totalSeats"
                  min="1"
                  value={form.totalSeats}
                  onChange={handleChange}
                  placeholder="Example: 100"
                  required
                />
              </div>

              <div className="screen-actions">
                <button type="submit">
                  {editId !== null ? "Update Screen" : "Add Screen"}
                </button>

                {editId !== null && (
                  <button type="button" onClick={handleCancel}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </section>

        <section className="screen-table-section">
          <h3>All Screens ({screens.length})</h3>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Theatre</th>
                  <th>Screen Name</th>
                  <th>Total Seats</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {screens.map((screen) => (
                  <tr key={screen.id}>
                    <td>{getTheatreName(screen.theatreId)}</td>
                    <td>{screen.screenName}</td>
                    <td>{screen.totalSeats}</td>
                    <td>
                      <button onClick={() => handleEdit(screen)}>
                        Edit
                      </button>

                      <button onClick={() => handleDelete(screen.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {screens.length === 0 && <p>No screens available.</p>}
          </div>
        </section>
      </main>
    </div>
  );
}

export default ScreenManagement;
