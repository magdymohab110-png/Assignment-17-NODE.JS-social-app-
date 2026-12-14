import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getMessaging } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";

// خد القيم دي من: Firebase Console > Project settings > General > Your apps
export const firebaseConfig = {
  apiKey: "AIzaSyCmt3Y9tnLbR3Ve57tKZQ7OXYeNPpS5sHY",
  authDomain: "social-app-c5ed0.firebaseapp.com",
  projectId: "social-app-c5ed0",
  storageBucket: "social-app-c5ed0.firebasestorage.app",
  messagingSenderId: "18059393110",
  appId: "1:18059393110:web:15a1d5ed4189a0bb7c23f7",
  measurementId: "G-23M90HCH30"
};

// خده من: Project settings > Cloud Messaging > Web Push certificates
export const VAPID_KEY = "BK588Mm76Y9pxj7ncPjPiQS9ypHIhMi7rgFLturNZdrBdGdPuj7eAR3ZB0fO2beylzrlFc9GsNdWPfPjXfePw0g";

const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);
