import React, { useState, useEffect } from "react";
import { View, Text, Button } from "react-native";

// IMPORTS FIREBASE
import firebase from "firebase/compat/app";
import "firebase/compat/auth";

// Importamos los componentes (vistas) de usuario logueado e invitado
import Logged from "./Logged";
import { useNavigation } from "@react-navigation/native";
import Invitado from "./Invitado";

export default function Cuentas() {
  const [login, setLogin] = useState(null);
  const navigation = useNavigation();

  useEffect(() => {
    const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
      setLogin(!!user); // true si hay usuario, false si no
    });

    // Limpia el listener cuando el componente se desmonta
    return () => unsubscribe();
  }, []);

  if (login === null) {
    return <Text>Cargando...</Text>;
  }

  if (login) {
    return (
      <View style={{ flex: 1 }}>
        <Logged />
        <View style={{ alignItems: 'center', marginVertical: 20 }}>
          <Button
            title="Cerrar sesión"
            color="#d32f2f"
            onPress={async () => {
              await firebase.auth().signOut();
              navigation.reset({
                index: 0,
                routes: [{ name: "Estacionamientos" }],
              });
            }}
          />
        </View>
      </View>
    );
  }
  return <Invitado />;
}
