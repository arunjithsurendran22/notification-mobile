/**
 * @format
 */
import { AppRegistry } from "react-native";
import App from "./App";
import { name as appName } from "./app.json";

// ✅ Firebase init
import "@react-native-firebase/app";
import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance } from "@notifee/react-native";

// ✅ Background handler (when app is killed or backgrounded)
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log("📩 Background message:", remoteMessage);

  await notifee.displayNotification({
    id: remoteMessage.data?.orderId || "default",
    title: remoteMessage.notification?.title || "Background Notification",
    body: remoteMessage.notification?.body || "Opened from background",
    android: {
      channelId: remoteMessage.data?.type === "cancellation" ? "cancellations" : "orders",
      importance: AndroidImportance.HIGH,
      sound: remoteMessage.data?.type === "cancellation" ? "cancellation" : "new_order",
    },
    data: remoteMessage.data,
  });
});

AppRegistry.registerComponent(appName, () => App);
