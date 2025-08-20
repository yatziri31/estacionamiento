import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Cuentas from "../screens/perfil/Cuentas";
import Login from "../screens/perfil/Login";
import Registrar from "../screens/perfil/Registrar";

const Stack = createNativeStackNavigator();

export default function RutasPerfil() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="cuentas"
        component={Cuentas}
        options={{ title: "Mi Cuenta" }}
      />
      <Stack.Screen
        name="login"
        component={Login}
        options={{ title: "Iniciar Sesión" }}
      />
      <Stack.Screen
        name="Registrar"
        component={Registrar}
        options={{ title: "Registrar" }}
      />
    </Stack.Navigator>
  );
}
