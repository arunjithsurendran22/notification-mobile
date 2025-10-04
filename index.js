/**
 * @format
 */
import { AppRegistry } from "react-native";
import App from "./App";
import { name as appName } from "./app.json";

import "@react-native-firebase/app";
import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance } from "@notifee/react-native";
import { deleteByOrderId, isDeleteMsg, toChannelId } from "./src/utils/notifications";

// ✅ Runs when app is backgrounded or killed (Android). iOS requires content-available + bg mode.
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  try {
    console.log("📩 Background message:", remoteMessage);

    // 🔥 remote delete broadcast from server
    if (isDeleteMsg(remoteMessage)) {
      await deleteByOrderId(remoteMessage.data.orderId);
      return; // don’t show anything
    }

    // normal push → show local notif
    await notifee.displayNotification({
      id: remoteMessage?.data?.orderId || "default", // stable id for deletion
      title: remoteMessage?.notification?.title || "Background Notification",
      body: remoteMessage?.notification?.body || "Opened from background",
      android: {
        channelId: toChannelId(remoteMessage?.data?.type),
        importance: AndroidImportance.HIGH,
        sound: remoteMessage?.data?.type === "cancellation" ? "cancellation" : "new_order",
        pressAction: { id: "default" }, // to get PRESS events
      },
      data: remoteMessage?.data,
    });
  } catch (e) {
    console.log("BG handler error:", e);
  }
});

AppRegistry.registerComponent(appName, () => App);
