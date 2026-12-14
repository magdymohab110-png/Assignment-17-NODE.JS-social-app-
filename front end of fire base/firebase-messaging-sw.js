// الـ service worker مش بيدعم import عادي، فبنستخدم importScripts مع نسخة compat
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

// نفس الـ config اللي في firebase.js
firebase.initializeApp({
  apiKey: "AIzaSyCmt3Y9tnLbR3Ve57tKZQ7OXYeNPpS5sHY",
  authDomain: "social-app-c5ed0.firebaseapp.com",
  projectId: "social-app-c5ed0",
  storageBucket: "social-app-c5ed0.firebasestorage.app",
  messagingSenderId: "18059393110",
  appId: "1:18059393110:web:15a1d5ed4189a0bb7c23f7",
  measurementId: "G-23M90HCH30"
});

const messaging = firebase.messaging();

// الإشعار وانت قافل التاب أو في الخلفية
messaging.onBackgroundMessage((payload) => {
  // لو الباك اند بعت "notification" المتصفح هيعرضه لوحده، فنتجنب التكرار
  if (payload.notification) return;

  const { title, body } = payload.data || {};
  self.registration.showNotification(title || "New message", { body });
});
