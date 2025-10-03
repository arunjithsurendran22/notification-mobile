import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { RootStackParamList } from "../navigation/AppNavigator";

type OrderRouteProp = RouteProp<RootStackParamList, "Order">;

export default function OrderScreen() {
  const route = useRoute<OrderRouteProp>();
  const { orderId } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📦 Order Screen</Text>
      <Text style={styles.text}>Order ID: {orderId}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
  text: { fontSize: 18 },
});
