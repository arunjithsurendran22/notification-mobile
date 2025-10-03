import React from "react";
import { View, Text, StyleSheet, Button, Alert } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import messaging from "@react-native-firebase/messaging";

type NavProp = StackNavigationProp<RootStackParamList, "Home">;

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();

  // 🔹 Show FCM Token
  const showToken = async () => {
    const token = await messaging().getToken();
    console.log("✅ Current FCM Token:", token);
    Alert.alert("FCM Token", token);
  };

  // 🔹 Simulate
  const simulateNewOrder = () => {
    navigation.navigate("Order", { orderId: "12345" });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🏠 Home Screen</Text>
      <Button
        title="Go to Test Order"
        onPress={() => navigation.navigate("Order", { orderId: "12345" })}
      />
      <View style={{ marginTop: 20 }}>
        <Button title="📲 Show My FCM Token" onPress={showToken} />
      </View>
      <View style={{ marginTop: 20 }}>
        <Button title="🔔 Simulate New Order Notification" onPress={simulateNewOrder} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 20, fontWeight: "bold" },
});
