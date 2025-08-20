import React, { useState, useRef } from "react";
import { StyleSheet, View, Text, KeyboardAvoidingView, ScrollView, Platform } from "react-native";
import { Input, Icon, Button } from "react-native-elements";
import Toast from "react-native-easy-toast";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";

function valoresDefault() {
  return {
    email: "",
    password: "",
  };
}

const isEmpty = (value) => !value || value.trim() === "";

const validarEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const size = (value) => value.length;


export default function FormLogin({ navigation }) {
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [datos, setDatos] = useState(valoresDefault());
  const [error, setError] = useState("");
  const toastRef = useRef();

  const onChange = (e, type) => {
    setDatos({ ...datos, [type]: e.nativeEvent.text });
  };

  const onSubmit = () => {
    setError("");
    if (isEmpty(datos.email) || isEmpty(datos.password)) {
      setError("No puedes dejar campos vacíos");
      toastRef.current && toastRef.current.show("No puedes dejar campos vacíos");
      return;
    }
    if (!validarEmail(datos.email)) {
      setError("Estructura del email incorrecta");
      toastRef.current && toastRef.current.show("Estructura del email incorrecta");
      return;
    }
    if (size(datos.password) < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      toastRef.current && toastRef.current.show("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    setError("");
    // Autenticación real con Firebase
    firebase
      .auth()
      .signInWithEmailAndPassword(datos.email, datos.password)
      .then(() => {
        toastRef.current && toastRef.current.show("Inicio de sesión exitoso");
        // Navegar directamente a estacionamientos usando reset
        if (navigation) {
          navigation.reset({
            index: 0,
            routes: [{ name: "Estacionamientos" }],
          });
        }
      })
      .catch((err) => {
        setError("Error: " + err.message);
        toastRef.current && toastRef.current.show("Error: " + err.message);
      });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={styles.formContainer}>
          <Input
            placeholder="Correo Electrónico"
            containerStyle={styles.inputForm}
            onChange={(e) => onChange(e, "email")}
            value={datos.email}
            keyboardType="email-address"
            autoCapitalize="none"
            leftIcon={<Icon type="material-community" name="email-outline" color="#007AFF" size={24} />}
          />
          <Input
            placeholder="Contraseña"
            containerStyle={styles.inputForm}
            secureTextEntry={!mostrarPassword}
            onChange={(e) => onChange(e, "password")}
            value={datos.password}
            leftIcon={<Icon type="material-community" name="lock-outline" color="#007AFF" size={24} />}
            rightIcon={
              <Icon
                type="material-community"
                name={mostrarPassword ? "eye" : "eye-off"}
                color="#007AFF"
                size={24}
                onPress={() => setMostrarPassword(!mostrarPassword)}
              />
            }
          />

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <Button
            title="Iniciar Sesión"
            containerStyle={styles.btnContainer}
            buttonStyle={styles.btn}
            onPress={onSubmit}
            icon={{ name: "login", type: "material-community", color: "white", size: 22 }}
            iconRight
          />
          <Toast
            ref={toastRef}
            position="bottom"
            fadeInDuration={300}
            fadeOutDuration={1000}
            opacity={0.8}
            textStyle={{ color: "white" }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#F5F5F5",
  },
  inputForm: {
    width: "100%",
    marginBottom: 10,
  },
  btnContainer: {
    width: "100%",
    marginTop: 10,
  },
  btn: {
    backgroundColor: "#007AFF",
  },
  errorText: {
    color: "red",
    fontSize: 14,
    marginBottom: 10,
  },
});
