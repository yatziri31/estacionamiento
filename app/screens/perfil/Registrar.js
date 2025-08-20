import React from "react";
import { View, Text, Image, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
//Componente con la estructura del formulario de registro
import FormRegistro from "../../components/perfil/FormRegistro";

export default function Registrar(){
	return (
		<KeyboardAvoidingView
			style={{ flex: 1 }}
			behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
		>
			<ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
				<View style={styles.container}>
					<View style={styles.headerContainer}>
						<Text style={styles.slogan}>¡Crea tu cuenta y avanza!</Text>
					</View>
					<View style={styles.content}>
						<Image
							source={require('../../../assets/img/registro.png')}
							resizeMode="contain"
							style={styles.imagen}
						/>
						<View style={styles.formulario}>
							<FormRegistro/>
						</View>
					</View>
				</View>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}
const styles = StyleSheet.create({
		slogan: {
			textAlign: 'center',
			color: '#fff',
			fontWeight: 'bold',
			fontSize: 20,
			marginTop: 10,
			marginBottom: 10,
			fontFamily: 'Roboto',
		},
		container: {
			flex: 1,
			backgroundColor: '#eaf3fb',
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
			shadowOffset: { width: 0, height: 2 }
		},
		content: {
			flex: 1,
			width: '100%',
			justifyContent: 'center',
			alignItems: 'center',
			paddingBottom: 24,
		},
		imagen: {
			width: 120,
			height: 120,
			marginBottom: 10,
			marginTop: 18,
			alignSelf: 'center',
			borderRadius: 16,
			backgroundColor: '#fff',
		},
		formulario: {
			width: '95%',
			backgroundColor: '#f0f6ff',
			borderRadius: 14,
			padding: 18,
			marginTop: 18,
			marginBottom: 18,
			alignSelf: 'center',
			shadowColor: '#1976d2',
			shadowOpacity: 0.08,
			shadowRadius: 8,
			shadowOffset: { width: 0, height: 2 }
		}
	});