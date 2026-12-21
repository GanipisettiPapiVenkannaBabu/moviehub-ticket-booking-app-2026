
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getData, saveData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerBookingDetails.css";

function CustomerBookingDetails() {
  const navigate = useNavigate();
  const { bookingId } = useParams();

  const [customer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentCustomer") || "null");
    } catch {
      return null;
    }
  });

  const [booking, setBooking] = useState(null);
  const [details, setDetails] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!customer) {
      navigate("/customer/login", { replace: true });
      return;
    }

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

    const selectedBooking = bookings.find(
      (item) =>
        String(item.id) === String(bookingId) &&
        String(item.customerId) === String(customer.id)
    );

    if (!selectedBooking) {
      setBooking(null);
      setDetails(null);
      return;
    }

    const show = shows.find(
      (item) => String(item.id) === String(selectedBooking.showId)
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

    const seatIds = Array.isArray(selectedBooking.seatIds)
      ? selectedBooking.seatIds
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

    setBooking(selectedBooking);
    setDetails({ show, movie, theatre, screen, selectedSeats });
  }, [customer, bookingId, navigate]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const handleCancelBooking = () => {
    if (!booking || !customer) return;

    if (booking.status === "Cancelled") {
      setMessage("This booking is already cancelled.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    const bookings = getData(STORAGE_KEYS.BOOKINGS);

    const updatedBookings = bookings.map((item) =>
      String(item.id) === String(booking.id) &&
      String(item.customerId) === String(customer.id)
        ? { ...item, status: "Cancelled" }
        : item
    );

    saveData(STORAGE_KEYS.BOOKINGS, updatedBookings);

    const notifications = getData(STORAGE_KEYS.NOTIFICATIONS);

    const newNotification = {
      id: "NT" + Date.now(),
      customerId: customer.id,
      bookingId: booking.id,
      title: "Booking Cancelled",
      message: `Booking ${booking.id} for ${
        details?.movie?.title || "your movie"
      } has been cancelled by the customer.`,
      type: "Cancellation",
      createdAt: new Date().toISOString(),
      isRead: false,
    };

    saveData(STORAGE_KEYS.NOTIFICATIONS, [
      ...notifications,
      newNotification,
    ]);

    const updatedBooking = {
      ...booking,
      status: "Cancelled",
    };

    setBooking(updatedBooking);
    setMessage("Your booking has been cancelled successfully.");
  };

  const handleLogout = () => {
    localStorage.removeItem("currentCustomer");
    navigate("/customer/login", { replace: true });
  };

  if (!customer) return null;

  if (!booking || !details) {
    return (
      <div className="booking-details-page">
        <nav className="booking-details-navbar">
          <h2>MovieHub</h2>
          <button onClick={() => navigate("/customer/bookings")}>
            My Bookings
          </button>
        </nav>

        <div className="booking-not-found">
          <h2>Booking Not Found</h2>
          <p>This booking does not exist or does not belong to your account.</p>
          <button onClick={() => navigate("/customer/bookings")}>
            Back to My Bookings
          </button>
        </div>
      </div>
    );
  }

  const status = booking.status || "Pending";

  return (
    <div className="booking-details-page">
      <nav className="booking-details-navbar">
        <h2>MovieHub</h2>

        <div className="booking-details-nav-actions">
          <span>Welcome, {customer.name || "Customer"}</span>
          <button onClick={() => navigate("/customer/dashboard")}>
            Dashboard
          </button>
          <button onClick={() => navigate("/customer/bookings")}>
            My Bookings
          </button>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="booking-details-container">
        <button
          className="booking-back-button"
          onClick={() => navigate("/customer/bookings")}
        >
          ← Back to My Bookings
        </button>

        <div className="booking-details-heading">
          <h1>Booking Details</h1>
          <p>Complete information about your movie ticket booking.</p>
        </div>

        <section className="booking-details-card">
          <div className="booking-details-header">
            <div>
              <span>Booking ID</span>
              <h2>{booking.id}</h2>
            </div>

            <span className={`details-status ${status.toLowerCase()}`}>
              {status}
            </span>
          </div>

          <div className="booking-movie-section">
            <h2>{details.movie?.title || "Movie unavailable"}</h2>
            <p>
              {details.movie?.genre || "Genre unavailable"} |{" "}
              {details.movie?.language || "Language unavailable"}
            </p>
          </div>

          <div className="booking-information-grid">
            <div>
              <span>Theatre</span>
              <strong>{details.theatre?.name || "Not available"}</strong>
            </div>
            <div>
              <span>Location</span>
              <strong>{details.theatre?.location || "Not available"}</strong>
            </div>
            <div>
              <span>Screen</span>
              <strong>{details.screen?.screenName || "Not available"}</strong>
            </div>
            <div>
              <span>Show Date</span>
              <strong>{formatDate(details.show?.showDate)}</strong>
            </div>
            <div>
              <span>Show Time</span>
              <strong>{details.show?.showTime || "Not available"}</strong>
            </div>
            <div>
              <span>Booking Date</span>
              <strong>{formatDate(booking.bookingDate)}</strong>
            </div>
          </div>

          <div className="booking-seats-section">
            <h3>Selected Seats</h3>

            {details.selectedSeats.length > 0 ? (
              <div className="booking-seat-list">
                {details.selectedSeats.map((seat) => (
                  <span key={seat.id}>{seat.seatNumber}</span>
                ))}
              </div>
            ) : (
              <p>Seat information is not available.</p>
            )}
          </div>

          <div className="booking-payment-section">
            <h3>Payment Information</h3>

            <div className="payment-detail-row">
              <span>Payment Method</span>
              <strong>{booking.paymentMethod || "Not available"}</strong>
            </div>

            <div className="payment-detail-row">
              <span>Payment Status</span>
              <strong>{booking.paymentStatus || "Not available"}</strong>
            </div>

            <div className="payment-detail-row total">
              <span>Total Amount</span>
              <strong>
                ₹{Number(booking.totalAmount || 0).toFixed(2)}
              </strong>
            </div>
          </div>

          {message && (
            <p className="cancellation-message">{message}</p>
          )}

          <div className="booking-details-footer">
            {status !== "Cancelled" && (
              <button
                className="cancel-booking-button"
                onClick={handleCancelBooking}
              >
                Cancel Booking
              </button>
            )}

            <button onClick={() => navigate("/customer/bookings")}>
              My Bookings
            </button>

            <button onClick={() => navigate("/customer/dashboard")}>
              Dashboard
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default CustomerBookingDetails;
