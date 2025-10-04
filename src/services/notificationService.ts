import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance, EventType } from "@notifee/react-native";
import { deleteByOrderId, isDeleteMsg, toChannelId } from "../utils/notifications";

// ✅ wire everything for FG/BG/killed + delete
export async function setupNotificationListeners() {
  await requestPermissionAndSubscribe();
  await createChannels();

  // Foreground FCM
  messaging().onMessage(async (remoteMessage) => {
    console.log("📩 Foreground message:", remoteMessage);

    // remote delete broadcast
    if (isDeleteMsg(remoteMessage)) {
      await deleteByOrderId(remoteMessage.data!.orderId);
      return;
    }

    await notifee.displayNotification({
      id: remoteMessage.data?.orderId || "default",
      title: remoteMessage.notification?.title || "📢 Foreground Notification",
      body: remoteMessage.notification?.body || "Check details",
      android: {
        channelId: toChannelId(remoteMessage.data?.type),
        importance: AndroidImportance.HIGH,
        sound: remoteMessage.data?.type === "cancellation" ? "cancellation" : "new_order",
        pressAction: { id: "default" },
      },
      data: remoteMessage.data,
    });
  });

  // App opened from background by tapping
  messaging().onNotificationOpenedApp((remoteMessage) => {
    console.log("📩 opened (background):", remoteMessage?.data);
    const orderId = remoteMessage?.data?.orderId;
    if (orderId) (global as any).__navigateToOrder?.(orderId);
  });

  // App opened from killed by tapping
  const initial = await messaging().getInitialNotification();
  if (initial?.data?.orderId) {
    console.log("📩 opened (killed):", initial.data);
    (global as any).__navigateToOrder?.(initial.data.orderId);
  }

  // Notifee foreground press/dismiss
  notifee.onForegroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      const orderId = detail.notification?.id || detail.notification?.data?.orderId;

      // navigate into order
      if (orderId) (global as any).__navigateToOrder?.(orderId);

      // local cleanup (this device)
      await deleteByOrderId(orderId);

      // tell backend to broadcast delete to everyone (replace with your API)
      try {
        await fetch("https://your.api/notify/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        });
      } catch (e) {
        console.log("delete broadcast api failed:", e);
      }
    }
  });

  // Android background notifee events
  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      const orderId = detail.notification?.id || detail.notification?.data?.orderId;
      await deleteByOrderId(orderId);
    }
  });
}

// ✅ permission + topic
async function requestPermissionAndSubscribe() {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log("✅ Notifications permission granted");
    await messaging().subscribeToTopic("orders");
    console.log("📌 Subscribed to topic: orders");
  } else {
    console.log("❌ Permission denied");
  }
}

// ✅ channels + sounds
async function createChannels() {
  await notifee.createChannel({
    id: "orders",
    name: "Orders Channel",
    importance: AndroidImportance.HIGH,
    sound: "new_order",
  });

  await notifee.createChannel({
    id: "cancellations",
    name: "Cancellations Channel",
    importance: AndroidImportance.HIGH,
    sound: "cancellation",
  });

  console.log("📌 Notification channels created");
}
