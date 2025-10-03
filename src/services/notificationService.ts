import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance } from "@notifee/react-native";

// ✅ Setup Listeners
export async function setupNotificationListeners() {
  await requestPermissionAndSubscribe();
  await createChannels();

  // Foreground
  messaging().onMessage(async (remoteMessage) => {
    console.log("📩 Foreground message:", remoteMessage);

    await notifee.displayNotification({
      id: remoteMessage.data?.orderId || "default",
      title: remoteMessage.notification?.title || "📢 Foreground Notification",
      body: remoteMessage.notification?.body || "Check details",
      android: {
        channelId: remoteMessage.data?.type === "cancellation" ? "cancellations" : "orders",
        importance: AndroidImportance.HIGH,
        sound: remoteMessage.data?.type === "cancellation" ? "cancellation" : "new_order",
      },
      data: remoteMessage.data,
    });
  });

  // Background → app opened by tapping
  messaging().onNotificationOpenedApp((remoteMessage) => {
    console.log("📩 Notification opened (background):", remoteMessage?.data);
  });

  // Killed state
  messaging()
    .getInitialNotification()
    .then((remoteMessage) => {
      if (remoteMessage) {
        console.log("📩 Notification opened (killed):", remoteMessage?.data);
      }
    });
}

// ✅ Ask permission & subscribe
async function requestPermissionAndSubscribe() {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log("✅ Notifications permission granted");
    await messaging().subscribeToTopic("orders"); // subscribe all devices
    console.log("📌 Subscribed to topic: orders");
  } else {
    console.log("❌ Permission denied");
  }
}

// ✅ Create Android channels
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
