import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Colors } from "../constants/Colors";

interface AlertModalProps {
    visible: boolean;
    title: string;
    message: string;
    buttonText?: string;
    onPress: () => void;
}

export default function AlertModal({
  visible,
  title,
  message,
  buttonText = "OK",
  onPress,
}: AlertModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.container}>

          <Text style={styles.icon}>⚠️</Text>

          <Text style={styles.title}>
            {title}
          </Text>

          <Text style={styles.message}>
            {message}
          </Text>

         <TouchableOpacity
    style={styles.button}
    onPress={onPress}
>
    <Text style={styles.buttonText}>
        {buttonText}
    </Text>
</TouchableOpacity>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 25,
    alignItems: "center",
    elevation: 10,
  },

  icon: {
    fontSize: 55,
    marginBottom: 15,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.green600,
    marginBottom: 12,
  },

  message: {
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 25,
  },

  button: {
    width: "100%",
    backgroundColor: Colors.green600,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

});