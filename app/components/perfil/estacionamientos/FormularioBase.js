import React from "react";
import { StyleSheet, View, TouchableOpacity, Text, ActivityIndicator } from "react-native";

export default function FormularioBase({
  children,
  onCancel,
  onSubmit,
  submitTitle = "Actualizar",
  cancelTitle = "Cancelar",
  loading = false,
  submitDisabled = false,
}) {
  return (
    <View style={styles.container}>
      {children}
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={onCancel}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.cancelButtonText}>{cancelTitle}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, styles.updateButton]}
          onPress={onSubmit}
          disabled={submitDisabled || loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <Text style={styles.updateButtonText}>{submitTitle}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    padding: 20,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#757575",
  },
  cancelButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  updateButton: {
    backgroundColor: "#1976d2",
  },
  updateButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});

