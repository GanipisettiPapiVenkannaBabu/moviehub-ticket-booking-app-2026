
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerMyBookings.css";

function CustomerMyBookings() {
  const navigate = useNavigate();

  const [customer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentCustomer") || "null");
    } catch {
      return null;
    }
  });

  const [filter, setFilter] = useState("All");

  useEffect(() => {
    if (!customer) {
      navigate("/customer/login", { replace: true });
    }
  }, [customer, navigate]);

  if (!customer) return null;

  const readStorage = (key) => {
    try {
      const data = getData(key);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  };

  const bookings = readStorage(STORAGE_KEYS.BOOKINGS);
  const shows = readStorage(STORAGE_KEYS.SHOWS);
  const movies = readStorage(STORAGE_KEYS.MOVIES);
  const theatres = readStorage(STORAGE_KEYS.THEATRES);
  const screens = readStorage(STORAGE_KEYS.SCREENS);
  const seats = readStorage(STORAGE_KEYS.SEATS);

  const customerBookings = bookings
    .filter(
      (booking) =>
        String(booking.customerId) === String(customer.id)
    )
    .sort(
      (a, b) =>
        new Date(b.bookingDate || 0) -
        new Date(a.bookingDate || 0)
    );

  const filteredBookings =
    filter === "All"
      ? customerBookings
      : customerBookings.filter(
          (booking) =>
            (booking.status || "Pending") === filter
        );

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getBookingDetails = (booking) => {
    const show = shows.find(
      (item) => String(item.id) === String(booking.showId)
    );

    const movie = movies.find(
      (item) => String(item.id) === String(show?.movieId)
    );

    const theatre = theatres.find(
      (item) => String(item.id) === String(show?.theatreId)
    );

    const screen = screens.find(
      (item) => String(item.id) === String(show?.screenId)
    );

    const seatIds = Array.isArray(booking.seatIds)
      ? booking.seatIds
      : [];

    const selectedSeats = seats
      .filter((seat) =>
        seatIds.some((id) => String(id) === String(seat.id))
      )
      .sort((a, b) =>
        String(a.seatNumber || "").localeCompare(
          String(b.seatNumber || ""),
          undefined,
          { numeric: true }
        )
      );

    return { show, movie, theatre, screen, selectedSeats };
  };

  const handleLogout = () => {
    localStorage.removeItem("currentCustomer");
    navigate("/customer/login", { replace: true });
  };

  return (
    <div className="my-bookings-page">

      <nav className="my-bookings-navbar">
        <h2>MovieHub</h2>

        <div className="my-bookings-nav-actions">
          <span>Welcome, {customer.name || "Customer"}</span>

          <button onClick={() => navigate("/customer/dashboard")}>
            Dashboard
          </button>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="my-bookings-container">

        <h1>My Bookings</h1>

        <p className="my-bookings-subtitle">
          View your movie ticket bookings and payment details.
        </p>

        <div className="booking-filter-buttons">
          {["All", "Confirmed", "Pending", "Cancelled"].map(
            (status) => (
              <button
                key={status}
                className={filter === status ? "active" : ""}
                onClick={() => setFilter(status)}
              >
                {status}
              </button>
            )
          )}
        </div>

        {filteredBookings.length === 0 ? (
          <div className="no-bookings">
            <h2>No bookings found</h2>

            <p>
              {filter === "All"
                ? "You have not booked any movies yet."
                : `You don't have any ${filter.toLowerCase()} bookings.`}
            </p>

            <button onClick={() => navigate("/customer/movies")}>
              Browse Movies
            </button>
          </div>
        ) : (
          <div className="my-bookings-list">

            {filteredBookings.map((booking) => {
              const {
                show,
                movie,
                theatre,
                screen,
                selectedSeats,
              } = getBookingDetails(booking);

              const status = booking.status || "Pending";

              return (
                <div className="customer-booking-card" key={booking.id}>

                  <div className="customer-booking-header">
                    <div>
                      <h2>{movie?.title || "Movie unavailable"}</h2>
                      <p>Booking ID: {booking.id}</p>
                    </div>

                    <span className={`booking-status ${status.toLowerCase()}`}>
                      {status}
                    </span>
                  </div>

                  <div className="customer-booking-details">

                    <div>
                      <span>Theatre</span>
                      <strong>{theatre?.name || "Not available"}</strong>
                    </div>

                    <div>
                      <span>Location</span>
                      <strong>{theatre?.location || "Not available"}</strong>
                    </div>

                    <div>
                      <span>Screen</span>
                      <strong>{screen?.screenName || "Not available"}</strong>
                    </div>

                    <div>
                      <span>Show Date</span>
                      <strong>{formatDate(show?.showDate)}</strong>
                    </div>

                    <div>
                      <span>Show Time</span>
                      <strong>{show?.showTime || "Not available"}</strong>
                    </div>

                    <div>
                      <span>Booking Date</span>
                      <strong>{formatDate(booking.bookingDate)}</strong>
                    </div>

                    <div>
                      <span>Seats</span>
                      <strong>
                        {selectedSeats.length
                          ? selectedSeats.map((seat) => seat.seatNumber).join(", ")
                          : "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Payment Method</span>
                      <strong>{booking.paymentMethod || "Not available"}</strong>
                    </div>

                  </div>

                  <div className="customer-booking-footer">
                    <div>
                      <span>Total Amount</span>
                      <strong>
                        ₹{Number(booking.totalAmount || 0).toFixed(2)}
                      </strong>
                    </div>

                    <button
                      onClick={() =>
                        navigate(`/customer/bookings/${booking.id}`)
                      }
                    >
                      View Details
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

export default CustomerMyBookings;
