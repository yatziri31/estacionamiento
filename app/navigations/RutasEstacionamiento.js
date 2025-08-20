import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Estacionamientos from "../screens/estacionamientos/Estacionamientos";
import AgregarEstacionamiento from "../screens/estacionamientos/AgregarEstacionamiento";
import DetalleEstacionamiento from "../screens/estacionamientos/DetalleEstacionamiento";
import AddReview from "../screens/estacionamientos/AddReview";
import Reviews from "../screens/estacionamientos/Reviews";
import Reservas from "../screens/Reservas";
import PagoDigital from "../screens/PagoDigital";
const Stack = createNativeStackNavigator();
export default function RutasEstacionamiento() {
	return (
		<Stack.Navigator>
			<Stack.Screen
				name="estacionamiento"
				component={Estacionamientos}
				options={{ headerShown: false }}
			/>
			<Stack.Screen
				name="agregar-est"
				component={AgregarEstacionamiento}
				options={{ title: "Nuevo Estacionamiento" }}
			/>
			<Stack.Screen
				name="detalle-estacionamiento"
				component={DetalleEstacionamiento}
				options={{ title: "Detalle Estacionamiento" }}
			/>
			<Stack.Screen
				name="add-review-estacionamiento"
				component={AddReview}
				options={{ title: "Agregar Opinión" }}
			/>
			<Stack.Screen
				name="Reviews"
				component={Reviews}
				options={{ title: "Comentarios" }}
			/>
			<Stack.Screen
				name="disponibilidad"
				component={Reservas}
				options={{ title: "Disponibilidad del Estacionamiento" }}
			/>
			<Stack.Screen
				name="PagoDigital"
				component={PagoDigital}
				options={{ title: "Pago Digital" }}
			/>
		</Stack.Navigator>
	);
}