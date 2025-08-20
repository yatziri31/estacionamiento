import React, { useState, useRef } from "react"; 
import { StyleSheet, View, KeyboardAvoidingView, ScrollView, Platform } from "react-native";
import { Input, Icon, Button } from "react-native-elements";
import Toast from "react-native-easy-toast";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import { useNavigation } from "@react-navigation/native";  // <-- Importar useNavigation

function valoresDefault() {
  return {
    email: "",
    password: "",
    repeatedPassword: "",
  };
}

const isEmpty = (value) => !value || value.trim() === "";

const validarEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const size = (value) => value.length;

export default function FormRegistro() {
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarRepeat, setMostrarRepeat] = useState(false);
  const [datos, setDatos] = useState(valoresDefault());

  const toastRef = useRef();

  const navigation = useNavigation();  // <-- Hook para navegación

  const onChange = (e, type) => {
    setDatos({ ...datos, [type]: e.nativeEvent.text });
  };

  const onSubmit = () => {
    if (isEmpty(datos.email) || isEmpty(datos.password) || isEmpty(datos.repeatedPassword)) {
      toastRef.current.show("No puedes dejar campos vacíos");
      return;
    }
    if (!validarEmail(datos.email)) {
      toastRef.current.show("Estructura del email incorrecta");
      return;
    }
    if (size(datos.password) < 6) {
      toastRef.current.show("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (datos.password !== datos.repeatedPassword) {
      toastRef.current.show("Las contraseñas deben ser iguales");
      return;
    }

    firebase
      .auth()
      .createUserWithEmailAndPassword(datos.email, datos.password)
      .then((respuesta) => {
        toastRef.current.show("Usuario creado correctamente");
        console.log("Respuesta Firebase:", respuesta);
        navigation.reset({
          index: 0,
          routes: [{ name: "Estacionamientos" }],
        }); // <-- Redireccionar directamente a estacionamientos usando reset
      })
      .catch((err) => {
        if (err.code === "auth/email-already-in-use") {
          toastRef.current.show("El correo electrónico ya está en uso, intente con un correo diferente");
        } else {
          toastRef.current.show(`Error: ${err.message}`);
        }
        console.log("Error Firebase:", err);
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
          <Input
            placeholder="Repetir Contraseña"
            containerStyle={styles.inputForm}
            secureTextEntry={!mostrarRepeat}
            onChange={(e) => onChange(e, "repeatedPassword")}
            value={datos.repeatedPassword}
            leftIcon={<Icon type="material-community" name="lock-check-outline" color="#007AFF" size={24} />}
            rightIcon={
              <Icon
                type="material-community"
                name={mostrarRepeat ? "eye" : "eye-off"}
                color="#007AFF"
                size={24}
                onPress={() => setMostrarRepeat(!mostrarRepeat)}
              />
            }
          />
          <Button
            title="Registrar"
            containerStyle={styles.btnContainer}
            buttonStyle={styles.btn}
            onPress={onSubmit}
            icon={{ name: "account-plus", type: "material-community", color: "white", size: 22 }}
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
    padding: 20,
  },
  inputForm: {
    width: "100%",
    marginBottom: 15,
  },
  btnContainer: {
    width: "100%",
    marginTop: 20,
  },
  btn: {
    backgroundColor: "#007AFF",
    paddingVertical: 10,
    borderRadius: 5,
  },
});
