
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { getData, saveData, STORAGE_KEYS } from "../utils/storage";
import "./BookingManagement.css";

function BookingManagement() {
  const [bookings, setBookings] = useState(
    getData(STORAGE_KEYS.BOOKINGS)
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Get related information using IDs
  const customers = getData(STORAGE_KEYS.CUSTOMERS);
  const shows = getData(STORAGE_KEYS.SHOWS);
  const movies = getData(STORAGE_KEYS.MOVIES);
  const theatres = getData(STORAGE_KEYS.THEATRES);
  const screens = getData(STORAGE_KEYS.SCREENS);
  const seats = getData(STORAGE_KEYS.SEATS);
  const bookingSeats = getData(STORAGE_KEYS.BOOKING_SEATS);

  // Find customer details
  const getCustomer = (customerId) =>
    customers.find((customer) => String(customer.id) === String(customerId));

  // Find show details
  const getShow = (showId) =>
    shows.find((show) => String(show.id) === String(showId));

  // Get seat numbers for a booking
  const getBookingSeatNumbers = (booking) => {
    let seatIds = booking.seatIds || [];

    if (seatIds.length === 0) {
      seatIds = bookingSeats
        .filter(
          (item) => String(item.bookingId) === String(booking.id)
        )
        .map((item) => item.seatId);
    }

    return seatIds
      .map((seatId) =>
        seats.find((seat) => String(seat.id) === String(seatId))
      )
      .filter(Boolean)
      .map((seat) => seat.seatNumber);
  };

  // Get movie, theatre and show information
  const getBookingDetails = (booking) => {
    const show = getShow(booking.showId);

    const movie = show
      ? movies.find(
          (item) => String(item.id) === String(show.movieId)
        )
      : null;

    const theatre = show
      ? theatres.find(
          (item) => String(item.id) === String(show.theatreId)
        )
      : null;

    const screen = show
      ? screens.find(
          (item) => String(item.id) === String(show.screenId)
        )
      : null;

    return { show, movie, theatre, screen };
  };

  // Cancel booking
  const cancelBooking = (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    const updatedBookings = bookings.map((booking) =>
      String(booking.id) === String(bookingId)
        ? { ...booking, status: "Cancelled" }
        : booking
    );

    setBookings(updatedBookings);
    saveData(STORAGE_KEYS.BOOKINGS, updatedBookings);

    if (
      selectedBooking &&
      String(selectedBooking.id) === String(bookingId)
    ) {
      setSelectedBooking({
        ...selectedBooking,
        status: "Cancelled",
      });
    }
  };

  // Search and filter bookings
  const filteredBookings = bookings.filter((booking) => {
    const customer = getCustomer(booking.customerId);

    const searchValue = searchTerm.toLowerCase();

    const matchesSearch =
      String(booking.id).toLowerCase().includes(searchValue) ||
      (customer?.name || "").toLowerCase().includes(searchValue) ||
      (customer?.phone || "").includes(searchValue) ||
      (customer?.email || "").toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" ||
      (booking.status || "Pending") === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="booking-management">
      <div className="booking-header">
        <div>
          <h1>Booking Management</h1>
          <p>View and manage customer ticket bookings.</p>
        </div>

        <Link to="/admin" className="booking-back-button">
          Back to Dashboard
        </Link>
      </div>

      <div className="booking-summary">
        <div className="booking-summary-card">
          <h3>Total Bookings</h3>
          <p>{bookings.length}</p>
        </div>

        <div className="booking-summary-card">
          <h3>Confirmed</h3>
          <p>
            {bookings.filter((b) => b.status === "Confirmed").length}
          </p>
        </div>

        <div className="booking-summary-card">
          <h3>Pending</h3>
          <p>
            {bookings.filter((b) => !b.status || b.status === "Pending").length}
          </p>
        </div>

        <div className="booking-summary-card">
          <h3>Cancelled</h3>
          <p>
            {bookings.filter((b) => b.status === "Cancelled").length}
          </p>
        </div>
      </div>

      <div className="booking-controls">
        <input
          type="text"
          placeholder="Search by booking ID, customer name, phone or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Pending">Pending</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="booking-table-container">
        <table className="booking-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Customer</th>
              <th>Movie</th>
              <th>Show Date</th>
              <th>Seats</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredBookings.length > 0 ? (
              filteredBookings.map((booking) => {
                const customer = getCustomer(booking.customerId);
                const { show, movie } = getBookingDetails(booking);
                const seatNumbers = getBookingSeatNumbers(booking);

                return (
                  <tr key={booking.id}>
                    <td>#{booking.id}</td>

                    <td>{customer?.name || "Unknown Customer"}</td>

                    <td>{movie?.title || "Unknown Movie"}</td>

                    <td>{show?.showDate || "N/A"}</td>

                    <td>
                      {seatNumbers.length > 0
                        ? seatNumbers.join(", ")
                        : "N/A"}
                    </td>

                    <td>
                      ₹{Number(booking.totalAmount || 0).toFixed(2)}
                    </td>

                    <td>
                      <span
                        className={`booking-status ${
                          (booking.status || "Pending").toLowerCase()
                        }`}
                      >
                        {booking.status || "Pending"}
                      </span>
                    </td>

                    <td>
                      <div className="booking-actions">
                        <button
                          className="booking-view-button"
                          onClick={() =>
                            setSelectedBooking(
                              selectedBooking?.id === booking.id
                                ? null
                                : booking
                            )
                          }
                        >
                          {selectedBooking?.id === booking.id
                            ? "Hide"
                            : "View"}
                        </button>

                        <button
                          className="booking-cancel-button"
                          disabled={booking.status === "Cancelled"}
                          onClick={() => cancelBooking(booking.id)}
                        >
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="booking-empty">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedBooking && (
        <div className="booking-details">
          <h2>Booking Details</h2>

          {(() => {
            const customer = getCustomer(selectedBooking.customerId);
            const { show, movie, theatre, screen } =
              getBookingDetails(selectedBooking);

            const seatNumbers = getBookingSeatNumbers(selectedBooking);

            return (
              <div className="booking-details-grid">
                <p>
                  <strong>Booking ID:</strong> #{selectedBooking.id}
                </p>

                <p>
                  <strong>Customer:</strong>{" "}
                  {customer?.name || "Unknown Customer"}
                </p>

                <p>
                  <strong>Phone:</strong> {customer?.phone || "N/A"}
                </p>

                <p>
                  <strong>Email:</strong> {customer?.email || "N/A"}
                </p>

                <p>
                  <strong>Movie:</strong> {movie?.title || "N/A"}
                </p>

                <p>
                  <strong>Theatre:</strong> {theatre?.name || "N/A"}
                </p>

                <p>
                  <strong>Screen:</strong> {screen?.screenName || "N/A"}
                </p>

                <p>
                  <strong>Show Date:</strong> {show?.showDate || "N/A"}
                </p>

                <p>
                  <strong>Show Time:</strong> {show?.showTime || "N/A"}
                </p>

                <p>
                  <strong>Seats:</strong>{" "}
                  {seatNumbers.length ? seatNumbers.join(", ") : "N/A"}
                </p>

                <p>
                  <strong>Total Amount:</strong> ₹
                  {Number(selectedBooking.totalAmount || 0).toFixed(2)}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  {selectedBooking.status || "Pending"}
                </p>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

export default BookingManagement;
