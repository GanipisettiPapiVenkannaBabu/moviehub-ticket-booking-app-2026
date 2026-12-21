
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerBookingSummary.css";

function CustomerBookingSummary() {
  const navigate = useNavigate();
  const location = useLocation();

  const currentCustomer = JSON.parse(
    localStorage.getItem("currentCustomer") || "null"
  );

  const bookingDetails = location.state;

  const shows = getData(STORAGE_KEYS.SHOWS);
  const movies = getData(STORAGE_KEYS.MOVIES);
  const theatres = getData(STORAGE_KEYS.THEATRES);
  const screens = getData(STORAGE_KEYS.SCREENS);
  const seats = getData(STORAGE_KEYS.SEATS);

  const show = shows.find(
    (item) => String(item.id) === String(bookingDetails?.showId)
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

  const selectedSeats = seats.filter((seat) =>
    bookingDetails?.seatIds?.some(
      (seatId) => String(seatId) === String(seat.id)
    )
  );

  const getSeatPrice = (seat) => {
    const storedPrice = Number(seat.price);

    if (storedPrice > 0) return storedPrice;

    const type = String(seat.seatType || "").toLowerCase();

    if (type === "premium") return 200;
    if (type === "recliner") return 300;

    return 100;
  };

  const totalAmount = selectedSeats.reduce(
    (total, seat) => total + getSeatPrice(seat),
    0
  );

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (!bookingDetails ||
      !bookingDetails.showId ||
      !Array.isArray(bookingDetails.seatIds) ||
      bookingDetails.seatIds.length === 0 ||
      !show ||
      !movie ||
      !theatre ||
      !screen ||
      selectedSeats.length !== bookingDetails.seatIds.length
  ) {
    return (
      <div className="booking-summary-page">
        <main className="summary-container">
          <h2>Booking details not found.</h2>
          <button onClick={() => navigate("/customer/movies")}>
            Back to Movies
          </button>
        </main>
      </div>
    );
  }

  const handleContinue = () => {
    navigate("/customer/payment", {
      state: {
        showId: show.id,
        seatIds: selectedSeats.map((seat) => seat.id),
        totalAmount,
      },
    });
  };

  return (
    <div className="booking-summary-page">
      <nav className="summary-navbar">
        <h2>MovieHub</h2>

        <div>
          <span>Welcome, {currentCustomer?.name || "Customer"}</span>
          <button onClick={() => navigate("/customer/dashboard")}>
            Dashboard
          </button>
        </div>
      </nav>

      <main className="summary-container">
        <button
          className="summary-back-button"
          onClick={() => navigate(-1)}
        >
          ← Back to Seat Selection
        </button>

        <h1>Booking Summary</h1>

        <p className="summary-subtitle">
          Check your booking details before continuing.
        </p>

        <section className="summary-card">
          <h2>{movie.title}</h2>

          <div className="summary-details">
            <div>
              <span>Theatre</span>
              <strong>{theatre.name}</strong>
            </div>

            <div>
              <span>Location</span>
              <strong>{theatre.location}</strong>
            </div>

            <div>
              <span>Screen</span>
              <strong>{screen.screenName}</strong>
            </div>

            <div>
              <span>Show Date</span>
              <strong>{formatDate(show.showDate)}</strong>
            </div>

            <div>
              <span>Show Time</span>
              <strong>{show.showTime}</strong>
            </div>
          </div>

          <div className="summary-seat-section">
            <h3>Selected Seats</h3>

            <div className="summary-seat-list">
              {selectedSeats.map((seat) => (
                <div className="summary-seat" key={seat.id}>
                  <span>{seat.seatNumber}</span>
                  <strong>₹{getSeatPrice(seat)}</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="summary-price-section">
            <div>
              <span>Number of seats</span>
              <strong>{selectedSeats.length}</strong>
            </div>

            <div className="summary-total">
              <span>Total Amount</span>
              <strong>₹{totalAmount}</strong>
            </div>
          </div>

          <button
            className="summary-continue-button"
            onClick={handleContinue}
          >
            Continue to Payment →
          </button>
        </section>
      </main>
    </div>
  );
}

export default CustomerBookingSummary;
