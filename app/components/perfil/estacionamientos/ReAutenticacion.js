import React, { useState } from "react";
import { StyleSheet, View, Text } from "react-native";
import { Input, Button } from "react-native-elements";
import { isEmpty } from "lodash";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";

export default function ReAutenticacion({
  setShowModal,
  toastRef,
  onSuccess,
  actionType = "cambiar email"
}) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReAuth = async () => {
    if (isEmpty(password)) {
      toastRef.current.show("La contraseña no puede estar vacía", 3000);
      return;
    }

    setLoading(true);
    try {
      const user = firebase.auth().currentUser;
      if (!user || !user.email) {
        toastRef.current.show("Usuario no autenticado", 3000);
        return;
      }

      // Crear credenciales para re-autenticación
      const credential = firebase.auth.EmailAuthProvider.credential(
        user.email,
        password
      );

      // Re-autenticar al usuario
      await user.reauthenticateWithCredential(credential);
      
      toastRef.current.show("Re-autenticación exitosa", 3000);
      onSuccess(); // Llamar a la función de éxito
      
    } catch (error) {
      console.log("Error en re-autenticación:", error);
      
      if (error.code === 'auth/wrong-password') {
        toastRef.current.show("Contraseña incorrecta", 3000);
      } else if (error.code === 'auth/user-mismatch') {
        toastRef.current.show("Error de autenticación", 3000);
      } else {
        toastRef.current.show(`Error: ${error.message}`, 3000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Re-autenticación Requerida</Text>
      
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          Para {actionType}, necesitamos verificar tu identidad. 
          Ingresa tu contraseña actual.
        </Text>
      </View>
      
      <Input
        placeholder="Contraseña actual"
        containerStyle={styles.inputForm}
        onChangeText={(text) => setPassword(text)}
        value={password}
        secureTextEntry
        autoFocus
      />

      <View style={styles.buttonContainer}>
        <Button
          title="Cancelar"
          buttonStyle={[styles.button, styles.cancelButton]}
          onPress={() => setShowModal(false)}
          disabled={loading}
        />
        <Button
          title="Verificar"
          buttonStyle={[styles.button, styles.verifyButton]}
          onPress={handleReAuth}
          loading={loading}
        />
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
    color: "#d63031",
  },
  infoContainer: {
    backgroundColor: "#ffeaa7",
    borderColor: "#fdcb6e",
    borderWidth: 1,
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: "#2d3436",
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
  },
  cancelButton: {
    backgroundColor: "#757575",
  },
  verifyButton: {
    backgroundColor: "#d63031",
  },
});

