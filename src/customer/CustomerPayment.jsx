
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  getData,
  saveData,
  STORAGE_KEYS,
} from "../utils/storage";
import "./CustomerPayment.css";

// Safely recover the logged-in customer
function getCurrentCustomer() {
  try {
    const savedCustomer = JSON.parse(
      localStorage.getItem("currentCustomer") || "null"
    );

    if (savedCustomer && savedCustomer.id) {
      return savedCustomer;
    }

    // Backup: recover using separately stored customer ID
    const customerId = localStorage.getItem("currentCustomerId");

    if (!customerId) {
      return null;
    }

    const customers = getData(STORAGE_KEYS.CUSTOMERS);

    const customer = customers.find(
      (item) => String(item.id) === String(customerId)
    );

    if (customer) {
      const restoredCustomer = {
        ...customer,
        role: "customer",
      };

      localStorage.setItem(
        "currentCustomer",
        JSON.stringify(restoredCustomer)
      );

      return restoredCustomer;
    }

    return null;
  } catch {
    return null;
  }
}

function CustomerPayment() {
  const navigate = useNavigate();
  const location = useLocation();

  const bookingDetails = location.state;

  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [error, setError] = useState("");

  const shows = getData(STORAGE_KEYS.SHOWS);
  const movies = getData(STORAGE_KEYS.MOVIES);
  const seats = getData(STORAGE_KEYS.SEATS);

  const show = shows.find(
    (item) => String(item.id) === String(bookingDetails?.showId)
  );

  const movie = movies.find(
    (item) => String(item.id) === String(show?.movieId)
  );

  const selectedSeats = seats.filter((seat) =>
    bookingDetails?.seatIds?.some(
      (id) => String(id) === String(seat.id)
    )
  );

  function getSeatPrice(seat) {
    if (Number(seat.price) > 0) {
      return Number(seat.price);
    }

    const type = String(seat.seatType || "").toLowerCase();

    if (type === "premium") return 200;
    if (type === "recliner") return 300;

    return 100;
  }

  const totalAmount = selectedSeats.reduce(
    (total, seat) => total + getSeatPrice(seat),
    0
  );

  if (
    !bookingDetails ||
    !bookingDetails.showId ||
    !Array.isArray(bookingDetails.seatIds) ||
    bookingDetails.seatIds.length === 0
  ) {
    return (
      <div className="payment-page">
        <h2>Booking details are unavailable.</h2>
        <button onClick={() => navigate("/customer/movies")}>
          Browse Movies
        </button>
      </div>
    );
  }

  function handlePayment() {
    setError("");

    // Read customer session again at payment time
    const customer = getCurrentCustomer();

    if (!customer || !customer.id) {
      setError(
        "Customer session not found. Please log in again."
      );
      return;
    }

    if (!show || show.status !== "Scheduled" || !movie) {
      setError("This show is no longer available.");
      return;
    }

    if (
      selectedSeats.length !== bookingDetails.seatIds.length
    ) {
      setError("Some selected seats are unavailable.");
      return;
    }

    // Read the latest booking information
    const latestBookings = getData(STORAGE_KEYS.BOOKINGS);
    const latestBookingSeats = getData(
      STORAGE_KEYS.BOOKING_SEATS
    );

    // Find seats already booked for this show
    const activeBookings = latestBookings.filter(
      (booking) =>
        String(booking.showId) === String(show.id) &&
        booking.status !== "Cancelled"
    );

    const bookedSeatIds = new Set();

    activeBookings.forEach((booking) => {
      (booking.seatIds || []).forEach((id) => {
        bookedSeatIds.add(String(id));
      });
    });

    latestBookingSeats.forEach((bookingSeat) => {
      const relatedBooking = latestBookings.find(
        (booking) =>
          String(booking.id) === String(bookingSeat.bookingId)
      );

      if (
        relatedBooking &&
        String(bookingSeat.showId) === String(show.id) &&
        relatedBooking.status !== "Cancelled"
      ) {
        bookedSeatIds.add(String(bookingSeat.seatId));
      }
    });

    const alreadyBooked = bookingDetails.seatIds.some(
      (id) => bookedSeatIds.has(String(id))
    );

    if (alreadyBooked) {
      setError(
        "One or more seats have already been booked. Please select different seats."
      );
      return;
    }

    // Create booking
    const bookingId = `BK${Date.now()}`;

    const newBooking = {
      id: bookingId,
      customerId: customer.id,
      showId: show.id,
      seatIds: selectedSeats.map((seat) => seat.id),
      totalAmount,
      bookingDate: new Date().toISOString(),
      status: "Confirmed",
      paymentMethod,
      paymentStatus: "Demo Payment Successful",
    };

    // Save booking
    saveData(STORAGE_KEYS.BOOKINGS, [
      ...latestBookings,
      newBooking,
    ]);

    // Save individual booked seats
    const newBookingSeats = selectedSeats.map(
      (seat, index) => ({
        id: `${bookingId}-${index + 1}`,
        bookingId,
        showId: show.id,
        seatId: seat.id,
      })
    );

    saveData(STORAGE_KEYS.BOOKING_SEATS, [
      ...latestBookingSeats,
      ...newBookingSeats,
    ]);

    // Create customer notification
    const notifications = getData(
      STORAGE_KEYS.NOTIFICATIONS
    );

    const newNotification = {
      id: `NT${Date.now()}`,
      customerId: customer.id,
      bookingId,
      title: "New Booking Confirmed",
      message: `You booked ${movie.title}. Booking ID: ${bookingId}`,
      type: "Booking",
      createdAt: new Date().toISOString(),
      isRead: false,
    };

    saveData(STORAGE_KEYS.NOTIFICATIONS, [
      ...notifications,
      newNotification,
    ]);

    setConfirmedBooking(newBooking);
  }

  if (
    !show ||
    !movie ||
    selectedSeats.length !== bookingDetails.seatIds.length
  ) {
    return (
      <div className="payment-page">
        <h2>Booking details are unavailable.</h2>
        <button onClick={() => navigate("/customer/movies")}>
          Browse Movies
        </button>
      </div>
    );
  }

  // Successful payment screen
  if (confirmedBooking) {
    return (
      <div className="payment-page">
        <div className="payment-success-card">
          <div className="success-icon">✓</div>

          <h1>Booking Confirmed!</h1>
          <p>Your demo payment was successful.</p>

          <h3>Booking ID: {confirmedBooking.id}</h3>

          <p>Movie: {movie.title}</p>

          <p>
            Seats:{" "}
            {selectedSeats
              .map((seat) => seat.seatNumber)
              .join(", ")}
          </p>

          <h2>
            Amount Paid: ₹{confirmedBooking.totalAmount}
          </h2>

          <button
            onClick={() => navigate("/customer/bookings")}
          >
            View My Bookings
          </button>

          <button
            className="payment-secondary-button"
            onClick={() => navigate("/customer/dashboard")}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-page">
      <div className="payment-card">
        <h1>Payment</h1>

        <p>Movie: {movie.title}</p>

        <p>
          Selected Seats:{" "}
          {selectedSeats
            .map((seat) => seat.seatNumber)
            .join(", ")}
        </p>

        <div className="payment-total">
          Total Amount: ₹{totalAmount}
        </div>

        <h3>Select Payment Method</h3>

        <label className="payment-option">
          <input
            type="radio"
            value="UPI"
            checked={paymentMethod === "UPI"}
            onChange={(event) =>
              setPaymentMethod(event.target.value)
            }
          />
          UPI
        </label>

        <label className="payment-option">
          <input
            type="radio"
            value="Card"
            checked={paymentMethod === "Card"}
            onChange={(event) =>
              setPaymentMethod(event.target.value)
            }
          />
          Debit / Credit Card
        </label>

        <label className="payment-option">
          <input
            type="radio"
            value="Net Banking"
            checked={paymentMethod === "Net Banking"}
            onChange={(event) =>
              setPaymentMethod(event.target.value)
            }
          />
          Net Banking
        </label>

        {error && (
          <p className="payment-error">{error}</p>
        )}

        <button
          className="pay-now-button"
          onClick={handlePayment}
        >
          Pay ₹{totalAmount} (Demo)
        </button>

        <p className="demo-payment-note">
          This is a demonstration only. No real payment will be processed.
        </p>
      </div>
    </div>
  );
}

export default CustomerPayment;
