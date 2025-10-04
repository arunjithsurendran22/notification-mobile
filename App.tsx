import React, { useEffect } from "react";
import { NavigationContainer, createNavigationContainerRef } from "@react-navigation/native";
import AppNavigator from "./src/navigation/AppNavigator";
import { setupNotificationListeners } from "./src/services/notificationService";

export type RootStackParamList = {
  Home: undefined;
  Order: { orderId: string };
};

const navRef = createNavigationContainerRef<RootStackParamList>();

export default function App() {
  useEffect(() => {
    // expose navigation to notifee press handlers
    (global as any).__navigateToOrder = (orderId: string) => {
      if (navRef.isReady()) navRef.navigate("Order", { orderId });
    };
    setupNotificationListeners();
  }, []);

  return (
    <NavigationContainer ref={navRef}>
      <AppNavigator />
    </NavigationContainer>
  );
}

declare global {
  // for TypeScript happiness
  var __navigateToOrder: undefined | ((orderId: string) => void);
}
