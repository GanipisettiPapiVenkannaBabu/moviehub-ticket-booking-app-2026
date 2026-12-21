
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  getData,
  saveData,
  STORAGE_KEYS,
} from "../utils/storage";
import "./NotificationManagement.css";

function NotificationManagement() {
  const [notifications, setNotifications] = useState(() =>
    getData(STORAGE_KEYS.NOTIFICATIONS)
  );

  const [customers] = useState(() =>
    getData(STORAGE_KEYS.CUSTOMERS)
  );

  const [activeSection, setActiveSection] = useState("");
  const [filter, setFilter] = useState("All");
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    message: "",
    type: "Movie Update",
  });

  // Save notification data
  function updateNotifications(updatedData) {
    setNotifications(updatedData);
    saveData(STORAGE_KEYS.NOTIFICATIONS, updatedData);
  }

  // Refresh notifications created by Movie Management
  function handleSendNotification() {
    const latestNotifications = getData(STORAGE_KEYS.NOTIFICATIONS);

    setNotifications(latestNotifications);
    setActiveSection("view");

    alert(
      "Movie notifications are automatically generated when a new movie is added in Movie Management."
    );
  }

  // Open menu section
  function openSection(section) {
    setActiveSection(section);
    setEditId(null);
  }

  // Handle update form inputs
  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Select notification for update
  function handleEdit(notification) {
    setEditId(notification.id);

    setForm({
      title: notification.title || "",
      message: notification.message || "",
      type: notification.type || "Movie Update",
    });
  }

  // Update notification
  function handleUpdate(e) {
    e.preventDefault();

    if (!form.title.trim() || !form.message.trim()) {
      alert("Please enter notification title and message.");
      return;
    }

    const updatedData = notifications.map((notification) =>
      String(notification.id) === String(editId)
        ? {
            ...notification,
            title: form.title.trim(),
            message: form.message.trim(),
            type: form.type,
          }
        : notification
    );

    updateNotifications(updatedData);

    setEditId(null);
    setActiveSection("view");

    alert("Notification updated successfully!");
  }

  // Delete notification
  function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this notification?")) {
      return;
    }

    const updatedData = notifications.filter(
      (notification) =>
        String(notification.id) !== String(id)
    );

    updateNotifications(updatedData);

    alert("Notification deleted successfully!");
  }

  // Mark one notification as read
  function markAsRead(id) {
    const updatedData = notifications.map((notification) =>
      String(notification.id) === String(id)
        ? { ...notification, isRead: true }
        : notification
    );

    updateNotifications(updatedData);
  }

  // Mark all notifications as read
  function markAllAsRead() {
    const updatedData = notifications.map((notification) => ({
      ...notification,
      isRead: true,
    }));

    updateNotifications(updatedData);
  }

  // Filter notifications
  const filteredNotifications = notifications.filter(
    (notification) => {
      if (filter === "Unread") return !notification.isRead;
      if (filter === "Read") return notification.isRead;
      return true;
    }
  );

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Get customer name
  function getCustomerName(customerId) {
    const customer = customers.find(
      (item) => String(item.id) === String(customerId)
    );

    return customer ? customer.name : "Customer not found";
  }

  return (
    <div className="notification-management">

      {/* HEADER */}

      <header className="notification-header">
        <div>
          <h1>Notification Management</h1>
          <p>Manage movie notifications for customers.</p>
        </div>

        <Link to="/admin" className="notification-back-button">
          Back to Dashboard
        </Link>
      </header>

      {/* ADMIN MENU */}

      <div className="notification-controls">

        <button onClick={handleSendNotification}>
          Send Notification
        </button>

        <button onClick={() => openSection("view")}>
          View Notifications
        </button>

        <button onClick={() => openSection("update")}>
          Update Notification
        </button>

        <button onClick={() => openSection("delete")}>
          Delete Notification
        </button>

      </div>

      {/* VIEW NOTIFICATIONS */}

      {activeSection === "view" && (
        <section className="notification-panel">

          <h2>All Notifications ({notifications.length})</h2>

          <div className="notification-summary">

            <div className="notification-summary-card">
              <h3>Total Notifications</h3>
              <p>{notifications.length}</p>
            </div>

            <div className="notification-summary-card">
              <h3>Unread Notifications</h3>
              <p>{unreadCount}</p>
            </div>

            <div className="notification-summary-card">
              <h3>Read Notifications</h3>
              <p>{notifications.length - unreadCount}</p>
            </div>

          </div>

          <div className="notification-filters">

            {["All", "Unread", "Read"].map((option) => (
              <button
                key={option}
                className={filter === option ? "active-filter" : ""}
                onClick={() => setFilter(option)}
              >
                {option}
              </button>
            ))}

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              Mark All as Read
            </button>

          </div>

          {filteredNotifications.length === 0 ? (

            <div className="notification-empty">
              <h3>No Notifications</h3>
              <p>Add a new movie in Movie Management to generate notifications.</p>
            </div>

          ) : (

            <div className="notification-list">

              {filteredNotifications.map((notification) => (
                <div
                  className={`notification-card ${
                    notification.isRead ? "read" : "unread"
                  }`}
                  key={notification.id}
                >

                  <div className="notification-content">

                    <h3>{notification.title}</h3>

                    <p>
                      Customer: {getCustomerName(notification.customerId)}
                    </p>

                    <p>{notification.message}</p>

                    <p>
                      Type: {notification.type || "Movie Update"}
                    </p>

                    <p>
                      Date:{" "}
                      {notification.createdAt
                        ? new Date(notification.createdAt).toLocaleString()
                        : "Date unavailable"}
                    </p>

                    <p>
                      Status: {notification.isRead ? "Read" : "Unread"}
                    </p>

                  </div>

                  {!notification.isRead && (
                    <button
                      onClick={() => markAsRead(notification.id)}
                    >
                      Mark as Read
                    </button>
                  )}

                </div>
              ))}

            </div>

          )}

        </section>
      )}

      {/* UPDATE NOTIFICATION */}

      {activeSection === "update" && (
        <section className="notification-panel">

          <h2>Update Notification</h2>

          {editId === null ? (

            notifications.length === 0 ? (

              <p>No notifications available to update.</p>

            ) : (

              <div className="notification-list">

                {notifications.map((notification) => (
                  <div className="notification-card" key={notification.id}>

                    <div className="notification-content">
                      <h3>{notification.title}</h3>
                      <p>{notification.message}</p>
                      <p>
                        Customer: {getCustomerName(notification.customerId)}
                      </p>
                    </div>

                    <button onClick={() => handleEdit(notification)}>
                      Edit
                    </button>

                  </div>
                ))}

              </div>

            )

          ) : (

            <form onSubmit={handleUpdate}>

              <div className="form-group">
                <label>Notification Title</label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Message</label>

                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Notification Type</label>

                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="Movie Update">Movie Update</option>
                  <option value="Booking">Booking</option>
                  <option value="Cancellation">Cancellation</option>
                  <option value="General">General</option>
                </select>
              </div>

              <button type="submit">
                Update Notification
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditId(null);
                  setForm({
                    title: "",
                    message: "",
                    type: "Movie Update",
                  });
                }}
              >
                Cancel
              </button>

            </form>

          )}

        </section>
      )}

      {/* DELETE NOTIFICATION */}

      {activeSection === "delete" && (
        <section className="notification-panel">

          <h2>Delete Notification</h2>

          {notifications.length === 0 ? (

            <p>No notifications available to delete.</p>

          ) : (

            <div className="notification-list">

              {notifications.map((notification) => (
                <div className="notification-card" key={notification.id}>

                  <div className="notification-content">
                    <h3>{notification.title}</h3>
                    <p>{notification.message}</p>
                    <p>
                      Customer: {getCustomerName(notification.customerId)}
                    </p>
                  </div>

                  <button
                    className="delete-notification-button"
                    onClick={() => handleDelete(notification.id)}
                  >
                    Delete
                  </button>

                </div>
              ))}

            </div>

          )}

        </section>
      )}

    </div>
  );
}

export default NotificationManagement;
