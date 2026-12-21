
import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { getData, STORAGE_KEYS } from "../utils/storage";
import "./ReportsAnalytics.css";

function ReportsAnalytics() {
  const bookings = getData(STORAGE_KEYS.BOOKINGS);
  const shows = getData(STORAGE_KEYS.SHOWS);
  const movies = getData(STORAGE_KEYS.MOVIES);
  const theatres = getData(STORAGE_KEYS.THEATRES);

  const confirmed = bookings.filter(
    (booking) => booking.status === "Confirmed"
  );

  const pending = bookings.filter(
    (booking) => booking.status === "Pending"
  );

  const cancelled = bookings.filter(
    (booking) => booking.status === "Cancelled"
  );

  const totalRevenue = confirmed.reduce(
    (total, booking) => total + Number(booking.totalAmount || 0),
    0
  );

  const movieReports = useMemo(() => {
    return movies.map((movie) => {
      const movieShows = shows.filter(
        (show) => Number(show.movieId) === Number(movie.id)
      );

      const movieBookings = confirmed.filter((booking) =>
        movieShows.some(
          (show) => Number(show.id) === Number(booking.showId)
        )
      );

      const revenue = movieBookings.reduce(
        (total, booking) =>
          total + Number(booking.totalAmount || 0),
        0
      );

      return {
        id: movie.id,
        title: movie.title,
        bookings: movieBookings.length,
        revenue,
      };
    });
  }, [movies, shows, confirmed]);

  const theatreReports = theatres.map((theatre) => {
    const theatreShows = shows.filter(
      (show) => Number(show.theatreId) === Number(theatre.id)
    );

    const theatreBookings = confirmed.filter((booking) =>
      theatreShows.some(
        (show) => Number(show.id) === Number(booking.showId)
      )
    );

    return {
      id: theatre.id,
      name: theatre.name,
      bookings: theatreBookings.length,
      revenue: theatreBookings.reduce(
        (total, booking) =>
          total + Number(booking.totalAmount || 0),
        0
      ),
    };
  });

  return (
    <div className="reports-page">
      <header className="reports-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>View your movie booking system performance.</p>
        </div>

        <Link to="/admin" className="back-dashboard">
          Back to Dashboard
        </Link>
      </header>

      <main className="reports-content">
        <h2>Booking Overview</h2>

        <div className="report-cards">
          <div className="report-card">
            <h3>Total Bookings</h3>
            <p>{bookings.length}</p>
          </div>

          <div className="report-card confirmed-card">
            <h3>Confirmed</h3>
            <p>{confirmed.length}</p>
          </div>

          <div className="report-card pending-card">
            <h3>Pending</h3>
            <p>{pending.length}</p>
          </div>

          <div className="report-card cancelled-card">
            <h3>Cancelled</h3>
            <p>{cancelled.length}</p>
          </div>

          <div className="report-card revenue-card">
            <h3>Total Revenue</h3>
            <p>₹{totalRevenue.toLocaleString("en-IN")}</p>
          </div>
        </div>

        <section className="report-section">
          <h2>Movie-wise Reports</h2>

          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Movie Name</th>
                  <th>Confirmed Bookings</th>
                  <th>Revenue</th>
                </tr>
              </thead>

              <tbody>
                {movieReports.length > 0 ? (
                  movieReports.map((movie) => (
                    <tr key={movie.id}>
                      <td>{movie.title}</td>
                      <td>{movie.bookings}</td>
                      <td>
                        ₹{movie.revenue.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3">No movie records available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="report-section">
          <h2>Theatre-wise Reports</h2>

          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Theatre Name</th>
                  <th>Confirmed Bookings</th>
                  <th>Revenue</th>
                </tr>
              </thead>

              <tbody>
                {theatreReports.length > 0 ? (
                  theatreReports.map((theatre) => (
                    <tr key={theatre.id}>
                      <td>{theatre.name}</td>
                      <td>{theatre.bookings}</td>
                      <td>
                        ₹{theatre.revenue.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3">No theatre records available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default ReportsAnalytics;
