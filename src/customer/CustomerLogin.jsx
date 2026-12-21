
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  getData,
  saveData,
  STORAGE_KEYS,
} from "../utils/storage";

import "./CustomerLogin.css";

function CustomerLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Display messages
  const showMessage = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  // Check whether customer details already exist
  const checkExistingCustomer = () => {
    const customers = getData(STORAGE_KEYS.CUSTOMERS);

    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const username = formData.username.trim().toLowerCase();

    return customers.some(
      (customer) =>
        String(customer.phone) === phone ||
        customer.email?.trim().toLowerCase() === email ||
        customer.username?.trim().toLowerCase() === username
    );
  };

  // Generate Demo OTP
  const handleSendOtp = (e) => {
    e.preventDefault();

    setMessage("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const username = formData.username.trim();
    const password = formData.password;

    // Validate empty fields
    if (
      !name ||
      !email ||
      !phone ||
      !username ||
      !password ||
      !formData.confirmPassword
    ) {
      showMessage("Please fill in all fields.");
      return;
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessage("Enter a valid email address.");
      return;
    }

    // Validate phone
    if (!/^[6-9]\d{9}$/.test(phone)) {
      showMessage("Enter a valid 10-digit Indian phone number.");
      return;
    }

    // Validate username
    if (username.length < 4) {
      showMessage("Username must contain at least 4 characters.");
      return;
    }

    // Validate password
    if (password.length < 6) {
      showMessage("Password must contain at least 6 characters.");
      return;
    }

    // Confirm password
    if (password !== formData.confirmPassword) {
      showMessage("Passwords do not match.");
      return;
    }

    // Check duplicate customer
    if (checkExistingCustomer()) {
      showMessage(
        "Phone number, email or username is already registered."
      );
      return;
    }

    // Generate six-digit demo OTP
    const newOtp = String(
      Math.floor(100000 + Math.random() * 900000)
    );

    setGeneratedOtp(newOtp);
    setOtp("");
    setShowOtp(true);

    showMessage(
      `Demo OTP: ${newOtp}. Enter this code to verify your number.`,
      "success"
    );
  };

  // Verify OTP and Register Customer
  const handleVerifyOtp = (e) => {
    e.preventDefault();

    if (otp.trim() !== generatedOtp) {
      showMessage("Invalid OTP. Please enter the correct OTP.");
      return;
    }

    // Read latest customer records
    const customers = getData(STORAGE_KEYS.CUSTOMERS);

    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const username = formData.username.trim();

    // Check duplicate details again
    const existingCustomer = customers.some(
      (customer) =>
        String(customer.phone) === phone ||
        customer.email?.trim().toLowerCase() === email ||
        customer.username?.trim().toLowerCase() === username.toLowerCase()
    );

    if (existingCustomer) {
      showMessage("This customer account already exists.");
      return;
    }

    // Create new customer
    const newCustomer = {
      id: Date.now(),
      name: formData.name.trim(),
      email: email,
      phone: phone,
      username: username,
      password: formData.password,
      createdAt: new Date().toISOString(),
    };

    // Save customer in Local Storage
    try {
      customers.push(newCustomer);

      saveData(STORAGE_KEYS.CUSTOMERS, customers);

      // Confirm that customer was saved
      const savedCustomers = getData(STORAGE_KEYS.CUSTOMERS);

      const customerSaved = savedCustomers.some(
        (customer) => String(customer.id) === String(newCustomer.id)
      );

      if (!customerSaved) {
        throw new Error("Customer could not be saved.");
      }

      setShowOtp(false);
      setGeneratedOtp("");
      setOtp("");

      showMessage(
        "Registration successful! Redirecting to Login...",
        "success"
      );

      // Navigate to common login page
      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (error) {
      showMessage(
        "Registration failed. Please try again."
      );
    }
  };

  // Change registration details
  const handleChangeDetails = () => {
    setShowOtp(false);
    setOtp("");
    setGeneratedOtp("");
    setMessage("");
  };

  return (
    <div className="customer-login-page">

      <div className="customer-login-card">

        <h1>MovieHub</h1>

        <p className="login-subtitle">
          Create your customer account.
        </p>

        <h2>Customer Registration</h2>

        {!showOtp ? (

          <form onSubmit={handleSendOtp}>

            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter 10-digit phone number"
              value={formData.phone}
              onChange={(e) => {
                setFormData((previous) => ({
                  ...previous,
                  phone: e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 10),
                }));
              }}
              maxLength="10"
              required
            />

            <label>Username</label>
            <input
              type="text"
              name="username"
              placeholder="Create your username"
              value={formData.username}
              onChange={handleChange}
              required
            />

            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Create your password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Re-enter your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />

            <button
              type="submit"
              className="login-submit"
            >
              Generate OTP
            </button>

          </form>

        ) : (

          <form onSubmit={handleVerifyOtp}>

            <label>Enter OTP</label>

            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) =>
                setOtp(
                  e.target.value.replace(/\D/g, "").slice(0, 6)
                )
              }
              maxLength="6"
              required
            />

            <button
              type="submit"
              className="login-submit"
            >
              Verify OTP & Register
            </button>

            <button
              type="button"
              className="back-button"
              onClick={handleChangeDetails}
            >
              Change Details
            </button>

          </form>

        )}

        {/* Success and Error Messages */}
        {message && (
          <p className={`login-message ${messageType}`}>
            {message}
          </p>
        )}

        {/* Common Login Link */}
        <p className="login-subtitle">
          Already registered?{" "}
          <Link to="/login">
            Go to Login
          </Link>
        </p>

      </div>

    </div>
  );
}

export default CustomerLogin;
