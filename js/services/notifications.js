import { app, db } from "../firebase-config.js";
import { auth } from "../auth.js";

import {
    doc,
    setDoc
}
from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

import {
    getMessaging,
    getToken,
    onMessage
}
from "https://www.gstatic.com/firebasejs/12.2.1/firebase-messaging.js";

const messaging =
    getMessaging(app);

onMessage(messaging, (payload) => {
  console.log("Notification reçue :", payload);

  alert(
    payload.notification?.title +
    "\n\n" +
    payload.notification?.body
  );
});

export async function initialiserNotifications() {

    if (!auth.currentUser) {
        return;
    }

    const estMobile =
        /Android|iPhone|iPad|iPod/i
        .test(
            navigator.userAgent
        );

    if (!estMobile) {
        return;
    }

    try {

        const permission =
            await Notification.requestPermission();

        const registration =
            await navigator.serviceWorker.register(
                "./firebase-messaging-sw.js"
            );

        const tokenPromise =
            getToken(
                messaging,
                {
                    vapidKey:
                        "BA65h3QaFlA-leZVFxMwq5UTqHD6dYgJ-tgRP7XBzKBjK4wM8xbQN3LzQRNRjBmGzskIoI7vgZsRrl2SjyYoXCQ",
                    serviceWorkerRegistration:
                        registration
                }
            );
        
        const token =
            await tokenPromise;
        
        await setDoc(
            doc(
                db,
                "devices",
                token
            ),
            {
                token,
                utilisateur:
                    auth.currentUser?.email || "",
                dateMaj:
                    new Date().toISOString(),
                test:
                    "VERSION_V2"
            }
        );
        
    }
    catch(err) {

        alert(
            "ERREUR : " +
            err.message
        );

    }

}
