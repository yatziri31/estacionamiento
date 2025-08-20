import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import TopEstacionamientos from "../screens/TopEstacionamientos";
import Reviews from "../screens/estacionamientos/Reviews";

const Stack = createNativeStackNavigator();

export default function RutasTopEstacionamientos() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="TopEstacionamientos"
        component={TopEstacionamientos}
        options={{ 
          title: "Top Estacionamientos",
          headerShown: false
        }}
      />
      <Stack.Screen
        name="Reviews"
        component={Reviews}
        options={{ title: "Comentarios" }}
      />
    </Stack.Navigator>
  );
}

