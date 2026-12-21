
import React, { useState } from "react";
import { getData, saveData, STORAGE_KEYS } from "../utils/storage";
import { Link } from "react-router-dom";
import "./TheatreManagement.css";

function TheatreManagement() {
  const [theatres, setTheatres] = useState(() =>
    getData(STORAGE_KEYS.THEATRES)
  );

  const [activeSection, setActiveSection] = useState("");

  const emptyForm = {
    name: "",
    location: "",
    screens: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.location.trim() || !form.screens) {
      alert("Please fill in all fields.");
      return;
    }

    const screenCount = Number(form.screens);

    if (!Number.isInteger(screenCount) || screenCount <= 0) {
      alert("Enter a valid number of screens.");
      return;
    }

    const updatedTheatres =
      editId !== null
        ? theatres.map((theatre) =>
            theatre.id === editId
              ? {
                  ...theatre,
                  name: form.name.trim(),
                  location: form.location.trim(),
                  screens: screenCount,
                }
              : theatre
          )
        : [
            ...theatres,
            {
              id: Date.now(),
              name: form.name.trim(),
              location: form.location.trim(),
              screens: screenCount,
            },
          ];

    setTheatres(updatedTheatres);
    saveData(STORAGE_KEYS.THEATRES, updatedTheatres);

    setForm(emptyForm);
    setEditId(null);
    setActiveSection("view");

    alert(editId !== null ? "Theatre updated successfully!" : "Theatre added successfully!");
  }

  function handleEdit(theatre) {
    setEditId(theatre.id);

    setForm({
      name: theatre.name || "",
      location: theatre.location || "",
      screens: String(theatre.screens || ""),
    });

    setActiveSection("update");
  }

  function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this theatre?"
    );

    if (!confirmDelete) return;

    const updatedTheatres = theatres.filter(
      (theatre) => theatre.id !== id
    );

    setTheatres(updatedTheatres);
    saveData(STORAGE_KEYS.THEATRES, updatedTheatres);

    alert("Theatre deleted successfully!");
  }

  function handleCancel() {
    setForm(emptyForm);
    setEditId(null);
  }

  function openSection(section) {
    setActiveSection(section);
    setForm(emptyForm);
    setEditId(null);
  }

  return (
    <div className="theatre-management">
      <header className="theatre-header">
        <h1>MovieHub Admin</h1>
        <Link to="/admin">Back to Dashboard</Link>
      </header>

      <main className="theatre-content">
        <h2>Theatre Management</h2>
        <p>Manage all theatre details here.</p>

        {/* FOUR MANAGEMENT OPTIONS */}

        <div className="theatre-menu">
          <button onClick={() => openSection("add")}>
            Add Theatre
          </button>

          <button onClick={() => openSection("view")}>
            View Theatres
          </button>

          <button onClick={() => openSection("update")}>
            Update Theatre
          </button>

          <button onClick={() => openSection("delete")}>
            Delete Theatre
          </button>
        </div>

        {/* ADD THEATRE */}

        {activeSection === "add" && (
          <section className="theatre-form-section">
            <h3>Add New Theatre</h3>

            <form onSubmit={handleSubmit} className="theatre-form">
              <div className="form-group">
                <label>Theatre Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter theatre name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Enter location"
                  required
                />
              </div>

              <div className="form-group">
                <label>Number of Screens</label>
                <input
                  type="number"
                  name="screens"
                  min="1"
                  value={form.screens}
                  onChange={handleChange}
                  placeholder="Enter screen count"
                  required
                />
              </div>

              <button type="submit" className="save-theatre-btn">
                Add Theatre
              </button>
            </form>
          </section>
        )}

        {/* VIEW THEATRES */}

        {activeSection === "view" && (
          <section className="theatre-table-section">
            <h3>All Theatres ({theatres.length})</h3>

            {theatres.length === 0 ? (
              <p>No theatres available.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Theatre Name</th>
                      <th>Location</th>
                      <th>Screens</th>
                    </tr>
                  </thead>

                  <tbody>
                    {theatres.map((theatre) => (
                      <tr key={theatre.id}>
                        <td>{theatre.id}</td>
                        <td>{theatre.name}</td>
                        <td>{theatre.location}</td>
                        <td>{theatre.screens}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* UPDATE THEATRE */}

        {activeSection === "update" && (
          <section className="theatre-form-section">
            <h3>Update Theatre</h3>

            {!editId ? (
              <>
                <p>Select a theatre to update:</p>

                {theatres.length === 0 ? (
                  <p>No theatres available.</p>
                ) : (
                  theatres.map((theatre) => (
                    <div key={theatre.id} className="theatre-action-row">
                      <span>
                        {theatre.name} - {theatre.location}
                      </span>

                      <button onClick={() => handleEdit(theatre)}>
                        Edit
                      </button>
                    </div>
                  ))
                )}
              </>
            ) : (
              <form onSubmit={handleSubmit} className="theatre-form">
                <div className="form-group">
                  <label>Theatre Name</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Location</label>
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Number of Screens</label>
                  <input
                    type="number"
                    name="screens"
                    min="1"
                    value={form.screens}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="save-theatre-btn">
                  Update Theatre
                </button>

                <button type="button" onClick={handleCancel}>
                  Cancel
                </button>
              </form>
            )}
          </section>
        )}

        {/* DELETE THEATRE */}

        {activeSection === "delete" && (
          <section className="theatre-table-section">
            <h3>Delete Theatre</h3>

            {theatres.length === 0 ? (
              <p>No theatres available.</p>
            ) : (
              theatres.map((theatre) => (
                <div key={theatre.id} className="theatre-action-row">
                  <span>
                    {theatre.name} - {theatre.location}
                  </span>

                  <button
                    className="delete-theatre-btn"
                    onClick={() => handleDelete(theatre.id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default TheatreManagement;
