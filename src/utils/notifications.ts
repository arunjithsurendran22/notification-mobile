import notifee from "@notifee/react-native";

export async function deleteByOrderId(orderId?: string) {
  if (!orderId) return;
  try {
    await notifee.cancelNotification(orderId);
    await notifee.cancelDisplayedNotification(orderId);
  } catch (e) {
    console.log("deleteByOrderId error:", e);
  }
}

export function isDeleteMsg(msg: any) {
  return msg?.data?.action === "delete" && !!msg?.data?.orderId;
}

export function toChannelId(type?: string) {
  return type === "cancellation" ? "cancellations" : "orders";
}
