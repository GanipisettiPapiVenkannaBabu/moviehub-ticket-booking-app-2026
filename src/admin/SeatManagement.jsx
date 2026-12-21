
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  getData,
  saveData,
  STORAGE_KEYS,
} from "../utils/storage";
import "./SeatManagement.css";

const SEAT_PRICES = {
  Regular: 100,
  Premium: 200,
  Recliner: 300,
};

// Standard 100-seat arrangement
const STANDARD_SEAT_LAYOUT = [
  { rows: ["A", "B", "C", "D"], seatType: "Regular" },
  { rows: ["E", "F", "G"], seatType: "Premium" },
  { rows: ["H", "I", "J"], seatType: "Recliner" },
];

function SeatManagement() {
  const [screens] = useState(() =>
    getData(STORAGE_KEYS.SCREENS)
  );

  const [seats, setSeats] = useState(() =>
    getData(STORAGE_KEYS.SEATS).map((seat) => ({
      ...seat,
      price: SEAT_PRICES[seat.seatType] ?? 100,
    }))
  );

  const [activeSection, setActiveSection] = useState("");

  const emptyForm = {
    screenId: "",
    seatNumber: "",
    seatType: "Regular",
  };

  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  }

  function openSection(section) {
    setActiveSection(section);
    setForm(emptyForm);
    setEditId(null);
  }

  function getScreenName(screenId) {
    const screen = screens.find(
      (item) => String(item.id) === String(screenId)
    );

    return screen ? screen.screenName : "Screen not found";
  }

  // Generate the standard 100 seats for a selected screen
  function handleGenerateStandardSeats() {
    if (!form.screenId) {
      alert("Please select a screen first.");
      return;
    }

    const selectedScreen = screens.find(
      (screen) => String(screen.id) === String(form.screenId)
    );

    if (!selectedScreen) {
      alert("Invalid screen selected.");
      return;
    }

    if (Number(selectedScreen.totalSeats) !== 100) {
      alert(
        "The standard seat generator requires a screen capacity of exactly 100 seats."
      );
      return;
    }

    const existingScreenSeats = seats.filter(
      (seat) =>
        String(seat.screenId) === String(selectedScreen.id)
    );

    if (existingScreenSeats.length > 100) {
      alert("This screen already has more than 100 seats.");
      return;
    }

    const existingSeatNumbers = new Set(
      existingScreenSeats.map((seat) =>
        String(seat.seatNumber).trim().toUpperCase()
      )
    );

    const newSeats = [];

    STANDARD_SEAT_LAYOUT.forEach((category) => {
      category.rows.forEach((row) => {
        for (let number = 1; number <= 10; number++) {
          const seatNumber = `${row}${number}`;

          if (!existingSeatNumbers.has(seatNumber)) {
            newSeats.push({
              id: Date.now() + newSeats.length,
              screenId: selectedScreen.id,
              seatNumber,
              seatType: category.seatType,
              price: SEAT_PRICES[category.seatType],
            });
          }
        }
      });
    });

    if (existingScreenSeats.length + newSeats.length > 100) {
      alert(
        "Existing seats prevent generating exactly 100 seats. Please review the current seat records."
      );
      return;
    }

    if (newSeats.length === 0) {
      alert("All 100 seats already exist for this screen.");
      return;
    }

    const updatedSeats = [...seats, ...newSeats];

    setSeats(updatedSeats);
    saveData(STORAGE_KEYS.SEATS, updatedSeats);

    setActiveSection("view");

    alert(
      `${newSeats.length} missing seats generated successfully! Total seats: 100.`
    );
  }

  // Add or update a single seat
  function handleSubmit(e) {
    e.preventDefault();

    const seatNumber = form.seatNumber.trim();

    if (!form.screenId || !seatNumber) {
      alert("Please fill in all fields.");
      return;
    }

    const selectedScreen = screens.find(
      (screen) => String(screen.id) === String(form.screenId)
    );

    if (!selectedScreen) {
      alert("Please select a valid screen.");
      return;
    }

    const price = SEAT_PRICES[form.seatType];

    if (price === undefined) {
      alert("Please select a valid seat type.");
      return;
    }

    const duplicate = seats.some(
      (seat) =>
        String(seat.screenId) === String(form.screenId) &&
        seat.seatNumber.trim().toLowerCase() ===
          seatNumber.toLowerCase() &&
        String(seat.id) !== String(editId)
    );

    if (duplicate) {
      alert("This seat number already exists in this screen.");
      return;
    }

    const seatsInTargetScreen = seats.filter(
      (seat) =>
        String(seat.screenId) === String(form.screenId) &&
        String(seat.id) !== String(editId)
    );

    if (
      seatsInTargetScreen.length >= Number(selectedScreen.totalSeats)
    ) {
      alert(
        `This screen supports only ${selectedScreen.totalSeats} seats.`
      );
      return;
    }

    const seatData = {
      screenId: form.screenId,
      seatNumber,
      seatType: form.seatType,
      price,
    };

    let updatedSeats;

    if (editId !== null) {
      updatedSeats = seats.map((seat) =>
        String(seat.id) === String(editId)
          ? { ...seat, ...seatData }
          : seat
      );
    } else {
      updatedSeats = [
        ...seats,
        {
          id: Date.now(),
          ...seatData,
        },
      ];
    }

    setSeats(updatedSeats);
    saveData(STORAGE_KEYS.SEATS, updatedSeats);

    setForm(emptyForm);
    setEditId(null);
    setActiveSection("view");

    alert(
      editId !== null
        ? "Seat updated successfully!"
        : "Seat added successfully!"
    );
  }

  function handleEdit(seat) {
    setEditId(seat.id);

    setForm({
      screenId: String(seat.screenId),
      seatNumber: seat.seatNumber,
      seatType: seat.seatType,
    });
  }

  function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this seat?"
    );

    if (!confirmDelete) return;

    const updatedSeats = seats.filter(
      (seat) => String(seat.id) !== String(id)
    );

    setSeats(updatedSeats);
    saveData(STORAGE_KEYS.SEATS, updatedSeats);

    if (String(editId) === String(id)) {
      setEditId(null);
      setForm(emptyForm);
    }

    alert("Seat deleted successfully!");
  }

  function handleCancel() {
    setEditId(null);
    setForm(emptyForm);
  }

  function getSeatPrice(seat) {
    return SEAT_PRICES[seat.seatType] ?? seat.price ?? 100;
  }

  function getCategoryCount(screenId, seatType) {
    return seats.filter(
      (seat) =>
        String(seat.screenId) === String(screenId) &&
        seat.seatType === seatType
    ).length;
  }

  return (
    <div className="seat-management">
      <header className="seat-header">
        <h1>MovieHub Admin</h1>
        <Link to="/admin">Back to Dashboard</Link>
      </header>

      <main className="seat-content">
        <h2>Seat Management</h2>
        <p>Manage seats for each screen.</p>

        {/* FOUR MANAGEMENT OPTIONS */}
        <div className="seat-menu">
          <button onClick={() => openSection("add")}>
            Add Seat
          </button>

          <button onClick={() => openSection("view")}>
            View Seats
          </button>

          <button onClick={() => openSection("update")}>
            Update Seat
          </button>

          <button onClick={() => openSection("delete")}>
            Delete Seat
          </button>
        </div>

        {/* ADD SEAT AND GENERATE 100 SEATS */}
        {activeSection === "add" && (
          <section className="seat-panel">
            <h3>Add New Seat</h3>

            {screens.length === 0 ? (
              <p>Please create a screen before adding seats.</p>
            ) : (
              <>
                <div className="form-group">
                  <label>Select Screen for Bulk Generation</label>

                  <select
                    name="screenId"
                    value={form.screenId}
                    onChange={handleChange}
                  >
                    <option value="">Choose a screen</option>

                    {screens.map((screen) => (
                      <option key={screen.id} value={screen.id}>
                        {screen.screenName} (Capacity: {screen.totalSeats})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="seat-actions">
                  <button
                    type="button"
                    className="seat-primary-btn"
                    onClick={handleGenerateStandardSeats}
                  >
                    Generate Standard 100 Seats
                  </button>
                </div>

                <p>
                  Regular: 40 seats × ₹100 | Premium: 30 seats × ₹200 |
                  Recliner: 30 seats × ₹300
                </p>

                <hr />

                <h3>Add Individual Seat</h3>

                <form onSubmit={handleSubmit} className="seat-form">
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
                          {screen.screenName} (Capacity: {screen.totalSeats})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Seat Number</label>

                    <input
                      type="text"
                      name="seatNumber"
                      value={form.seatNumber}
                      onChange={handleChange}
                      placeholder="Example: A1"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Seat Type</label>

                    <select
                      name="seatType"
                      value={form.seatType}
                      onChange={handleChange}
                    >
                      <option value="Regular">Regular - ₹100</option>
                      <option value="Premium">Premium - ₹200</option>
                      <option value="Recliner">Recliner - ₹300</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Ticket Price</label>
                    <input
                      value={`₹${SEAT_PRICES[form.seatType]}`}
                      readOnly
                    />
                  </div>

                  <div className="seat-actions">
                    <button type="submit" className="seat-primary-btn">
                      Add Seat
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        )}

        {/* VIEW SEATS */}
        {activeSection === "view" && (
          <section className="seat-panel">
            <h3>All Seats ({seats.length})</h3>

            {screens.map((screen) => {
              const screenSeats = seats.filter(
                (seat) =>
                  String(seat.screenId) === String(screen.id)
              );

              return (
                <div key={screen.id}>
                  <h3>{screen.screenName}</h3>

                  <p>
                    Total: {screenSeats.length} / {screen.totalSeats}
                    {" | "}
                    Regular: {getCategoryCount(screen.id, "Regular")}
                    {" | "}
                    Premium: {getCategoryCount(screen.id, "Premium")}
                    {" | "}
                    Recliner: {getCategoryCount(screen.id, "Recliner")}
                  </p>
                </div>
              );
            })}

            {seats.length === 0 ? (
              <p>No seats available.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Seat ID</th>
                      <th>Screen</th>
                      <th>Seat Number</th>
                      <th>Seat Type</th>
                      <th>Price</th>
                    </tr>
                  </thead>

                  <tbody>
                    {seats.map((seat) => (
                      <tr key={seat.id}>
                        <td>{seat.id}</td>
                        <td>{getScreenName(seat.screenId)}</td>
                        <td>{seat.seatNumber}</td>
                        <td>{seat.seatType}</td>
                        <td>₹{getSeatPrice(seat)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* UPDATE SEATS */}
        {activeSection === "update" && (
          <section className="seat-panel">
            <h3>Update Seat</h3>

            {editId === null ? (
              seats.length === 0 ? (
                <p>No seats available to update.</p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Screen</th>
                        <th>Seat Number</th>
                        <th>Seat Type</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {seats.map((seat) => (
                        <tr key={seat.id}>
                          <td>{getScreenName(seat.screenId)}</td>
                          <td>{seat.seatNumber}</td>
                          <td>{seat.seatType}</td>
                          <td>
                            <button
                              className="seat-edit-btn"
                              onClick={() => handleEdit(seat)}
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
              <form onSubmit={handleSubmit} className="seat-form">
                <div className="form-group">
                  <label>Select Screen</label>

                  <select
                    name="screenId"
                    value={form.screenId}
                    onChange={handleChange}
                    required
                  >
                    {screens.map((screen) => (
                      <option key={screen.id} value={screen.id}>
                        {screen.screenName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Seat Number</label>

                  <input
                    name="seatNumber"
                    value={form.seatNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Seat Type</label>

                  <select
                    name="seatType"
                    value={form.seatType}
                    onChange={handleChange}
                  >
                    <option value="Regular">Regular - ₹100</option>
                    <option value="Premium">Premium - ₹200</option>
                    <option value="Recliner">Recliner - ₹300</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Ticket Price</label>

                  <input
                    value={`₹${SEAT_PRICES[form.seatType]}`}
                    readOnly
                  />
                </div>

                <div className="seat-actions">
                  <button type="submit" className="seat-primary-btn">
                    Update Seat
                  </button>

                  <button
                    type="button"
                    className="seat-cancel-btn"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {/* DELETE SEATS */}
        {activeSection === "delete" && (
          <section className="seat-panel">
            <h3>Delete Seat</h3>

            {seats.length === 0 ? (
              <p>No seats available to delete.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Screen</th>
                      <th>Seat Number</th>
                      <th>Seat Type</th>
                      <th>Price</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {seats.map((seat) => (
                      <tr key={seat.id}>
                        <td>{getScreenName(seat.screenId)}</td>
                        <td>{seat.seatNumber}</td>
                        <td>{seat.seatType}</td>
                        <td>₹{getSeatPrice(seat)}</td>
                        <td>
                          <button
                            className="seat-delete-btn"
                            onClick={() => handleDelete(seat.id)}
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

export default SeatManagement;
