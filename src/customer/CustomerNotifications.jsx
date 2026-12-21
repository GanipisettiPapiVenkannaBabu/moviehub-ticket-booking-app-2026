
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getData, saveData, STORAGE_KEYS } from "../utils/storage";
import "./CustomerNotifications.css";

function CustomerNotifications() {
  const navigate = useNavigate();

  const [customer] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentCustomer") || "null");
    } catch {
      return null;
    }
  });

  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    if (!customer) {
      navigate("/customer/login", { replace: true });
      return;
    }

    loadNotifications();
  }, [customer, navigate]);

  const loadNotifications = () => {
    const allNotifications = getData(STORAGE_KEYS.NOTIFICATIONS);

    const customerNotifications = allNotifications
      .filter(
        (item) => String(item.customerId) === String(customer?.id)
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );

    setNotifications(customerNotifications);
  };

  const updateNotifications = (updatedCustomerNotifications) => {
    const allNotifications = getData(STORAGE_KEYS.NOTIFICATIONS);

    const customerIds = new Set(
      updatedCustomerNotifications.map((item) => String(item.id))
    );

    const updatedAllNotifications = allNotifications.map((item) => {
      if (
        String(item.customerId) === String(customer.id) &&
        customerIds.has(String(item.id))
      ) {
        return (
          updatedCustomerNotifications.find(
            (updated) => String(updated.id) === String(item.id)
          ) || item
        );
      }

      return item;
    });

    saveData(STORAGE_KEYS.NOTIFICATIONS, updatedAllNotifications);
    setNotifications(updatedCustomerNotifications);
  };

  const markAsRead = (notificationId) => {
    const updated = notifications.map((item) =>
      String(item.id) === String(notificationId)
        ? { ...item, isRead: true }
        : item
    );

    updateNotifications(updated);
  };

  const markAllAsRead = () => {
    const updated = notifications.map((item) => ({
      ...item,
      isRead: true,
    }));

    updateNotifications(updated);
  };

  const deleteNotification = (notificationId) => {
    const allNotifications = getData(STORAGE_KEYS.NOTIFICATIONS);

    const updatedAll = allNotifications.filter(
      (item) =>
        !(
          String(item.id) === String(notificationId) &&
          String(item.customerId) === String(customer.id)
        )
    );

    saveData(STORAGE_KEYS.NOTIFICATIONS, updatedAll);

    setNotifications((previous) =>
      previous.filter(
        (item) => String(item.id) !== String(notificationId)
      )
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("currentCustomer");
    navigate("/customer/login", { replace: true });
  };

  const filteredNotifications =
    filter === "All"
      ? notifications
      : filter === "Unread"
      ? notifications.filter((item) => !item.isRead)
      : notifications.filter((item) => item.isRead);

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (!customer) return null;

  return (
    <div className="customer-notifications-page">
      <nav className="customer-notifications-navbar">
        <h2>MovieHub</h2>

        <div className="customer-notifications-nav-actions">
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

      <main className="customer-notifications-container">
        <div className="customer-notifications-heading">
          <div>
            <h1>Notifications</h1>
            <p>
              You have {unreadCount} unread notification(s).
            </p>
          </div>

          <button
            className="mark-all-read-button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Mark All as Read
          </button>
        </div>

        <div className="notification-filter-buttons">
          {["All", "Unread", "Read"].map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="customer-no-notifications">
            <h2>No Notifications</h2>
            <p>You don't have any notifications in this category.</p>
            <button onClick={() => navigate("/customer/movies")}>
              Browse Movies
            </button>
          </div>
        ) : (
          <div className="customer-notification-list">
            {filteredNotifications.map((item) => (
              <div
                className={`customer-notification-card ${
                  item.isRead ? "read" : "unread"
                }`}
                key={item.id}
              >
                <div className="customer-notification-content">
                  <div className="customer-notification-title">
                    <h3>{item.title || "Notification"}</h3>

                    {!item.isRead && (
                      <span className="unread-indicator">New</span>
                    )}
                  </div>

                  <p>{item.message || "No message available."}</p>

                  <span className="customer-notification-date">
                    {formatDate(item.createdAt)}
                  </span>
                </div>

                <div className="customer-notification-actions">
                  {!item.isRead && (
                    <button
                      onClick={() => markAsRead(item.id)}
                    >
                      Mark as Read
                    </button>
                  )}

                  <button
                    className="delete-notification-button"
                    onClick={() => deleteNotification(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default CustomerNotifications;
