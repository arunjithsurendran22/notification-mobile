import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import AppNavigator from "./src/navigation/AppNavigator";
import { setupNotificationListeners } from "./src/services/notificationService";

export default function App() {
  useEffect(() => {
    setupNotificationListeners();
  }, []);

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}
