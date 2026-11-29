importScripts(
    "https://www.gstatic.com/firebasejs/12.2.1/firebase-app-compat.js"
);

importScripts(
    "https://www.gstatic.com/firebasejs/12.2.1/firebase-messaging-compat.js"
);

firebase.initializeApp({
    apiKey: "AIzaSyA2MRLuuhnYaB8xe7VoHh4koTt0UeU6kcU",
    authDomain: "budget-metp.firebaseapp.com",
    projectId: "budget-metp",
    storageBucket: "budget-metp.firebasestorage.app",
    messagingSenderId: "311289372367",
    appId: "1:311289372367:web:baa3d20ce527dfc645e1ba"
});

const messaging =
    firebase.messaging();

messaging.onBackgroundMessage((payload) => {

  console.log(
    "[firebase-messaging-sw.js] Message reçu",
    payload
  );

  self.registration.showNotification(
    payload.notification.title,
    {
      body: payload.notification.body,
      icon: "/assets/Image1.png"
    }
  );

});
