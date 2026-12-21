
import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerSeatSelection.css";

function CustomerSeatSelection() {
  const navigate = useNavigate();
  const { showId } = useParams();

  const [selectedSeats, setSelectedSeats] = useState([]);

  // Read data from Local Storage
  const movies = getData(STORAGE_KEYS.MOVIES);
  const theatres = getData(STORAGE_KEYS.THEATRES);
  const screens = getData(STORAGE_KEYS.SCREENS);
  const seats = getData(STORAGE_KEYS.SEATS);
  const shows = getData(STORAGE_KEYS.SHOWS);
  const bookings = getData(STORAGE_KEYS.BOOKINGS);
  const bookingSeats = getData(STORAGE_KEYS.BOOKING_SEATS);

  // Find the selected show
  const show = shows.find(
    (item) => String(item.id) === showId
  );

  if (!show || show.status !== "Scheduled") {
    return (
      <div className="seat-page">
        <h2>Show Not Available</h2>
        <button onClick={() => navigate("/customer/movies")}>
          Back to Movies
        </button>
      </div>
    );
  }

  // Find movie, theatre and screen
  const movie = movies.find(
    (item) => String(item.id) === String(show.movieId)
  );

  const theatre = theatres.find(
    (item) => String(item.id) === String(show.theatreId)
  );

  const screen = screens.find(
    (item) =>
      String(item.id) === String(show.screenId) &&
      String(item.theatreId) === String(show.theatreId)
  );

  if (!movie || !theatre || !screen) {
    return (
      <div className="seat-page">
        <h2>Show Details Not Found</h2>
        <button onClick={() => navigate("/customer/movies")}>
          Back to Movies
        </button>
      </div>
    );
  }

  // Get seats belonging to the selected screen
  const screenSeats = seats
    .filter(
      (seat) =>
        String(seat.screenId) === String(screen.id)
    )
    .sort((a, b) =>
      String(a.seatNumber).localeCompare(
        String(b.seatNumber),
        undefined,
        { numeric: true }
      )
    );

  // Find active bookings for this show
  const activeBookings = bookings.filter(
    (booking) =>
      String(booking.showId) === showId &&
      booking.status !== "Cancelled"
  );

  // Collect booked seat IDs
  const bookedSeatIds = new Set();

  activeBookings.forEach((booking) => {
    (booking.seatIds || []).forEach((seatId) => {
      bookedSeatIds.add(String(seatId));
    });
  });

  // Check separate Booking_Seat records
  bookingSeats.forEach((bookingSeat) => {
    const relatedBooking = bookings.find(
      (booking) =>
        String(booking.id) === String(bookingSeat.bookingId)
    );

    if (
      String(bookingSeat.showId) === showId &&
      relatedBooking &&
      relatedBooking.status !== "Cancelled"
    ) {
      bookedSeatIds.add(String(bookingSeat.seatId));
    }
  });

  // Get seat price based on category
  function getSeatPrice(seat) {
    if (Number(seat.price) > 0) {
      return Number(seat.price);
    }

    const type = String(seat.seatType).toLowerCase();

    if (type === "premium") return 200;
    if (type === "recliner") return 300;

    return 100;
  }

  // Select or unselect a seat
  function handleSeatClick(seat) {
    const seatId = String(seat.id);

    if (bookedSeatIds.has(seatId)) {
      return;
    }

    setSelectedSeats((previousSeats) =>
      previousSeats.includes(seatId)
        ? previousSeats.filter((id) => id !== seatId)
        : [...previousSeats, seatId]
    );
  }

  // Calculate total amount
  const totalAmount = screenSeats
    .filter((seat) =>
      selectedSeats.includes(String(seat.id))
    )
    .reduce(
      (total, seat) => total + getSeatPrice(seat),
      0
    );

  // Format date
  function formatDate(dateValue) {
    if (!dateValue) return "Date not available";

    const parts = String(dateValue).split("-");

    if (parts.length !== 3) return dateValue;

    const [year, month, day] = parts;

    return `${day}-${month}-${year}`;
  }

  // Continue to booking summary
  function handleContinue() {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat.");
      return;
    }

    navigate("/customer/booking-summary", {
      state: {
        showId: show.id,
        seatIds: selectedSeats,
        totalAmount: totalAmount,
      },
    });
  }

  return (
    <div className="seat-page">

      {/* Navbar */}
      <nav className="seat-navbar">
        <h2>MovieHub</h2>

        <div>
          <button onClick={() => navigate("/customer/movies")}>
            Movies
          </button>

          <button onClick={() => navigate("/customer/dashboard")}>
            Dashboard
          </button>
        </div>
      </nav>

      <main className="seat-content">

        {/* Back Button */}
        <button
          className="seat-back-button"
          onClick={() =>
            navigate(
              `/customer/theatres/${show.theatreId}/screens/${show.screenId}/shows/${show.movieId}`
            )
          }
        >
          ← Back to Shows
        </button>

        <h1>Select Your Seats</h1>

        <p className="seat-subtitle">
          Choose your preferred seats for the movie.
        </p>

        {/* Booking Information */}
        <div className="seat-movie-info">

          <div>
            <span>Movie</span>
            <h3>{movie.title}</h3>
          </div>

          <div>
            <span>Theatre</span>
            <h3>{theatre.name}</h3>
          </div>

          <div>
            <span>Screen</span>
            <h3>{screen.screenName}</h3>
          </div>

          <div>
            <span>Date</span>
            <h3>{formatDate(show.showDate)}</h3>
          </div>

          <div>
            <span>Show Time</span>
            <h3>{show.showTime}</h3>
          </div>

        </div>

        {/* Seat Legend */}
        <div className="seat-legend">

          <div>
            <span className="legend-box available"></span>
            Available
          </div>

          <div>
            <span className="legend-box selected"></span>
            Selected
          </div>

          <div>
            <span className="legend-box booked"></span>
            Booked
          </div>

        </div>

        {/* Cinema Screen */}
        <div className="cinema-screen">
          <div className="screen-shape"></div>
          <p>SCREEN THIS WAY</p>
        </div>

        {/* Seat Layout */}
        {screenSeats.length === 0 ? (
          <div className="no-seats">
            <h2>No Seats Available</h2>
            <p>
              No seats have been added to this screen yet.
            </p>
          </div>
        ) : (
          <div className="seat-layout">

            {screenSeats.map((seat) => {
              const seatId = String(seat.id);

              const isBooked = bookedSeatIds.has(seatId);

              const isSelected =
                selectedSeats.includes(seatId);

              let seatClass = "available";

              if (isBooked) {
                seatClass = "booked";
              } else if (isSelected) {
                seatClass = "selected";
              }

              return (
                <button
                  key={seat.id}
                  type="button"
                  disabled={isBooked}
                  className={`seat-button ${seatClass}`}
                  onClick={() => handleSeatClick(seat)}
                  title={`${seat.seatNumber} - ${seat.seatType} - ₹${getSeatPrice(seat)}`}
                >
                  <span>{seat.seatNumber}</span>
                </button>
              );
            })}

          </div>
        )}

        {/* Seat Selection Summary */}
        <div className="seat-summary">

          <div>
            <span>Selected Seats</span>

            <h3>
              {selectedSeats.length > 0
                ? screenSeats
                    .filter((seat) =>
                      selectedSeats.includes(String(seat.id))
                    )
                    .map((seat) => seat.seatNumber)
                    .join(", ")
                : "None"}
            </h3>
          </div>

          <div>
            <span>Total Amount</span>
            <h2>₹{totalAmount}</h2>
          </div>

          <button
            onClick={handleContinue}
            disabled={selectedSeats.length === 0}
          >
            Continue
          </button>

        </div>

      </main>
    </div>
  );
}

export default CustomerSeatSelection;
