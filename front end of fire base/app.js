import { getToken, onMessage } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";
import { messaging, VAPID_KEY } from "./firebase.js";

// رابط الباك اند اللي هيبعت الـ notification
const BACKEND_URL = "http://localhost:3000/send-notification";

// ✅ Get Token
$("#getTokenBtn").click(async () => {
  try {
    // 1) طلب إذن الإشعارات
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      return $("#status").html(`<span class="text-danger">Permission denied</span>`);
    }

    // 2) تسجيل الـ service worker واستنى لحد ما يبقى active
    await navigator.serviceWorker.register("firebase-messaging-sw.js");
    const registration = await navigator.serviceWorker.ready;

    // 3) جلب الـ token
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (!token) {
      return $("#status").html(`<span class="text-danger">No token received</span>`);
    }

    $("#tokenBox").val(token);
    $("#status").html(`<span class="text-success">Token ready</span>`);
  } catch (err) {
    console.error("Get token error:", err);
    $("#status").html(`<span class="text-danger">Error getting token</span>`);
  }
});

// ✅ Send Notification
$("#sendTestBtn").click(() => {
  console.log("send button clicked");

  const token = $("#tokenBox").val();

  if (!token) return alert("Token is empty!");

  $.ajax({
    url: BACKEND_URL,
    method: "POST",
    contentType: "application/json",
    data: JSON.stringify({ token }),
    success: (res) => {
      console.log("Backend response:", res);
      $("#status").html(`<span class="text-success">Notification sent</span>`);
    },
    error: (xhr, textStatus) => {
      // status = 0 غالبًا يعني CORS أو السيرفر مش واصل له
      console.error("AJAX failed:", xhr.status, textStatus);
      $("#status").html(
        `<span class="text-danger">Failed (${xhr.status} ${textStatus})</span>`
      );
    },
  });
});

// ✅ الإشعار وانت فاتح الصفحة (foreground)
onMessage(messaging, (payload) => {
  console.log("Foreground message:", payload);
  const { title, body } = payload.data || payload.notification || {};
  alert(`${title}\n${body}`);
});