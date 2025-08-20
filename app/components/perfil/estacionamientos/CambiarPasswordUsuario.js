import React, { useState } from "react";
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Input, Icon } from "react-native-elements";
import { isEmpty } from "lodash";
import { firebaseApp } from "../../../utils/firebase";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";

export default function CambiarPasswordUsuario({
  setShowModal,
  toastRef,
  setRealoadUserInfo,
}) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const onSubmit = async () => {
    if (isEmpty(password)) {
      toastRef.current.show("La contraseña no puede estar vacía", 3000);
      return;
    }

    if (password.length < 6) {
      toastRef.current.show("La contraseña debe tener al menos 6 caracteres", 3000);
      return;
    }

    if (password !== confirmPassword) {
      toastRef.current.show("Las contraseñas no coinciden", 3000);
      return;
    }

    setLoading(true);
    try {
      const user = firebase.auth().currentUser;
      if (user) {
        await user.updatePassword(password);

        toastRef.current.show("Contraseña actualizada correctamente", 3000);
        setRealoadUserInfo(true);
        setShowModal(false);
        
        // Limpiar campos
        setPassword("");
        setConfirmPassword("");
      } else {
        toastRef.current.show("Usuario no autenticado", 3000);
      }
    } catch (error) {
      toastRef.current.show("Error al actualizar la contraseña", 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cambiar Contraseña</Text>
      
      <Input
        placeholder="Nueva contraseña"
        containerStyle={styles.inputForm}
        onChangeText={(text) => setPassword(text)}
        value={password}
        secureTextEntry={showPassword}
        autoFocus
        rightIcon={
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Icon
              type="material-community"
              name={showPassword ? "eye-off" : "eye"}
              size={24}
              color="#757575"
            />
          </TouchableOpacity>
        }
      />

      <Input
        placeholder="Confirmar nueva contraseña"
        containerStyle={styles.inputForm}
        onChangeText={(text) => setConfirmPassword(text)}
        value={confirmPassword}
        secureTextEntry={showConfirmPassword}
        rightIcon={
          <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
            <Icon
              type="material-community"
              name={showConfirmPassword ? "eye-off" : "eye"}
              size={24}
              color="#757575"
            />
          </TouchableOpacity>
        }
      />

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => setShowModal(false)}
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, styles.updateButton]}
          onPress={onSubmit}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <Text style={styles.updateButtonText}>Actualizar</Text>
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
  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#1976d2",
  },
  inputForm: {
    marginBottom: 20,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingHorizontal: 10,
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

