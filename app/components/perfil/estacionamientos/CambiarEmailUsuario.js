import React, { useState } from "react";
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Input } from "react-native-elements";
import { isEmpty } from "lodash";
import { firebaseApp } from "../../../utils/firebase";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import ReAutenticacion from "./ReAutenticacion";

export default function CambiarEmailUsuario({
  emailActual,
  setShowModal,
  toastRef,
  setRealoadUserInfo,
}) {
  const [email, setEmail] = useState(emailActual);
  const [loading, setLoading] = useState(false);
  const [showReAuth, setShowReAuth] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");

  const handleReAuthSuccess = async () => {
    // Ahora que está re-autenticado, intentar cambiar el email
    setShowReAuth(false);
    setLoading(true);
    
    try {
      const user = firebase.auth().currentUser;
      if (user && pendingEmail) {
        await user.updateEmail(pendingEmail);
        
        toastRef.current.show("Email actualizado correctamente", 3000);
        setRealoadUserInfo(true);
        setShowModal(false);
        setPendingEmail("");
      }
    } catch (error) {
      console.log("Error al actualizar email después de re-auth:", error);
      toastRef.current.show("Error al actualizar el email", 3000);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async () => {
    if (isEmpty(email)) {
      toastRef.current.show("El email no puede estar vacío", 3000);
      return;
    }

    if (email === emailActual) {
      toastRef.current.show("El email es igual al actual", 3000);
      return;
    }

    // Validación básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toastRef.current.show("Formato de email inválido", 3000);
      return;
    }

    setLoading(true);
    try {
      const user = firebase.auth().currentUser;
      if (user) {
        await user.updateEmail(email);

        toastRef.current.show("Email actualizado correctamente", 3000);
        setRealoadUserInfo(true);
        setShowModal(false);
      } else {
        toastRef.current.show("Usuario no autenticado", 3000);
      }
    } catch (error) {
      console.log("Error al actualizar email:", error);
      
      // Manejar errores específicos de Firebase
      if (error.code === 'auth/requires-recent-login') {
        // Guardar el email pendiente y mostrar re-autenticación
        setPendingEmail(email);
        setShowReAuth(true);
        setLoading(false);
        return;
      } else if (error.code === 'auth/email-already-in-use') {
        toastRef.current.show("Este email ya está en uso por otra cuenta", 4000);
      } else if (error.code === 'auth/invalid-email') {
        toastRef.current.show("Formato de email inválido", 4000);
      } else {
        toastRef.current.show(`Error al actualizar: ${error.message}`, 4000);
      }
    } finally {
      setLoading(false);
    }
  };

  // Si necesita re-autenticación, mostrar ese componente
  if (showReAuth) {
    return (
      <ReAutenticacion
        setShowModal={setShowModal}
        toastRef={toastRef}
        onSuccess={handleReAuthSuccess}
        actionType="cambiar email"
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cambiar Email</Text>
      
      {/* Mensaje informativo */}
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          ⚠️ Por seguridad, cambiar el email puede requerir que vuelvas a iniciar sesión
        </Text>
      </View>
      
      <Input
        placeholder="Nuevo email"
        containerStyle={styles.inputForm}
        onChangeText={(text) => setEmail(text)}
        value={email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoFocus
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
  infoContainer: {
    backgroundColor: "#fff3cd",
    borderColor: "#ffeaa7",
    borderWidth: 1,
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: "#856404",
    textAlign: "center",
    lineHeight: 20,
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
