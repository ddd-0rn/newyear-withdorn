
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBvhL4ZIGEBLe5MIRQOoLN40WseSmDl0PA",
  authDomain: "newyear-ddd0rn.firebaseapp.com",
  projectId: "newyear-ddd0rn",
  storageBucket: "newyear-ddd0rn.firebasestorage.app",
  messagingSenderId: "535955420313",
  appId: "1:535955420313:web:1dda3a30ecf51ccc1c3408",
  measurementId: "G-ESMNXNLG0W"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Login Logging
window.LoginLogger = {
  async log(username, success) {
    try {
      await addDoc(collection(db, "login_logs"), {
        username: String(username).slice(0, 80),
        success: Boolean(success),
        timestamp: serverTimestamp()
      });
    } catch (error) {
      console.error("Login log failed:", error.code, error.message);
    }
  }
};

// Greeting Database
let greetingsCache = null;

window.GreetingDatabase = {
  async getGreeting(username) {
    try {
      if (!greetingsCache) {
        greetingsCache = getDocs(collection(db, "greetings"))
          .then(snapshot =>
            snapshot.docs.map(doc => doc.data())
          )
          .catch(error => {
            greetingsCache = null;
            throw error;
          });
      }

      const records = await greetingsCache;

      const clean = value => String(value || "")
        .normalize("NFC")
        .trim()
        .toLowerCase()
        .replace(/^@+/, "");

      return records.find(
        record => clean(record.username) === clean(username)
      ) || null;

    } catch (error) {
      console.error(
        "Greeting database failed:",
        error.code,
        error.message
      );
      throw error;
    }
  }
};

console.log("Firebase initialized successfully");
