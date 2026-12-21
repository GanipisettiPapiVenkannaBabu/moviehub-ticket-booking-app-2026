
// Local Storage keys
export const STORAGE_KEYS = {
  MOVIES: "movies",
  THEATRES: "theatres",
  SCREENS: "screens",
  SEATS: "seats",
  SHOWS: "shows",
  CUSTOMERS: "customers",
  BOOKINGS: "bookings",
  BOOKING_SEATS: "bookingSeats",
  NOTIFICATIONS: "notifications",
};

// Save data in Local Storage
export function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Get data from Local Storage
export function getData(key) {
  const data = localStorage.getItem(key);

  return data ? JSON.parse(data) : [];
}

// Delete data from Local Storage
export function deleteData(key) {
  localStorage.removeItem(key);
}

// Initialize sample data
export function initializeStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.MOVIES)) {
    const sampleMovies = [
      {
        id: 1,
        title: "RRR",
        genre: "Action",
        language: "Telugu",
        duration: 187,
        rating: 8.0,
      },
      {
        id: 2,
        title: "Baahubali",
        genre: "Action",
        language: "Telugu",
        duration: 159,
        rating: 8.2,
      },
      {
        id: 3,
        title: "Pushpa",
        genre: "Action",
        language: "Telugu",
        duration: 179,
        rating: 7.6,
      },
    ];

    saveData(STORAGE_KEYS.MOVIES, sampleMovies);
  }

  // Initialize empty collections
  Object.values(STORAGE_KEYS).forEach((key) => {
    if (!localStorage.getItem(key)) {
      saveData(key, []);
    }
  });
}
