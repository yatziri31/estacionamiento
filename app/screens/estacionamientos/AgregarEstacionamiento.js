import React from "react";
import { View, Text, StyleSheet } from "react-native";
import FormEstacionamiento from "../../components/perfil/FormEstacionamiento";

export default function AgregarEstacionamiento() {
	return (
	   <View style={styles.container}>
		   <View style={styles.headerContainer}>
			   <Text style={styles.headerTitle}>Nuevo Estacionamiento</Text>
			   <Text style={styles.slogan}>¡Ayuda a la comunidad agregando un lugar seguro y cómodo para estacionar!</Text>
		   </View>
		   <FormEstacionamiento />
	   </View>
	);
}

const styles = StyleSheet.create({
	slogan: {
		color: '#e3f2fd',
		fontSize: 15,
		fontFamily: 'Roboto',
		marginTop: 6,
		marginBottom: 2,
		textAlign: 'center',
		fontStyle: 'italic',
	},
	container: {
		flex: 1,
		backgroundColor: "#eaf3fb",
	},
	headerContainer: {
		backgroundColor: '#1976d2',
		paddingTop: 32,
		paddingBottom: 18,
		borderBottomLeftRadius: 18,
		borderBottomRightRadius: 18,
		marginBottom: 8,
		alignItems: 'center',
		shadowColor: '#1976d2',
		shadowOpacity: 0.12,
		shadowRadius: 8,
		shadowOffset: { width: 0, height: 2 },
	},
	headerTitle: {
		color: '#fff',
		fontSize: 24,
		fontWeight: 'bold',
		letterSpacing: 1,
		fontFamily: 'Roboto',
	},
});