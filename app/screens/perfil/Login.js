import React from "react";
import { View, Text, Image, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import FormLogin from "../../components/perfil/FormLogin";

export default function Login({ navigation }) {
	return (
		<KeyboardAvoidingView
			style={{ flex: 1 }}
			behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
		>
			<ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
				<View style={styles.container}>
					<View style={styles.headerContainer}>
						<Text style={styles.slogan}>¡Tu lugar te espera!</Text>
					</View>
					<View style={styles.content}>
						<Image
							source={require("../../../assets/img/park.png")}
							style={styles.image}
							resizeMode="contain"
						/>
						<View style={styles.formBox}>
							<FormLogin navigation={navigation} />
							<Text style={styles.textRegister}>
								¿Aún no tienes una cuenta?{' '}
								<Text
									style={styles.registerLink}
									onPress={() => navigation.navigate('Registrar')}
								>
									Regístrate
								</Text>
							</Text>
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
		fontSize: 22,
		marginTop: 10,
		marginBottom: 10,
		fontFamily: 'Roboto',
	},
	content: {
		flex: 1,
		width: '100%',
		justifyContent: 'center',
		alignItems: 'center',
		paddingBottom: 24,
	},
	container: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'flex-start',
		backgroundColor: '#eaf3fb',
		padding: 0,
	},
	headerContainer: {
		backgroundColor: '#1976d2',
		width: '100%',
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
	image: {
		width: 120,
		height: 120,
		marginBottom: 10,
		marginTop: 18,
		borderRadius: 16,
		backgroundColor: '#fff',
		borderWidth: 2,
		borderColor: '#1976d2',
		alignSelf: 'center',
	},
	formBox: {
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
		shadowOffset: { width: 0, height: 2 },
	},
	textRegister: {
		fontSize: 15,
		color: '#333',
		textAlign: 'center',
		marginTop: 18,
	},
	registerLink: {
		color: '#ff9800',
		fontWeight: 'bold',
	},
});