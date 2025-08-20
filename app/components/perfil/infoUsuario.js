import React, { useState } from "react";
import { StyleSheet, View, Text, Button } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Avatar } from "react-native-elements";
import * as Permissions from "expo-permissions";
import * as ImagePicker from "expo-image-picker";
import firebase from "firebase/compat/app";
import "firebase/compat/storage";

export default function InfoUsuario(propiedades) {
	// Recibimos los datos del usuario registrado que accedió al módulo
	const {
		userInfo: { uid, photoURL, displayName, email },
		toastRef,
		setCargando,
	} = propiedades;
	const [avatarError, setAvatarError] = useState(false);
	const navigation = useNavigation();

	const cambiarAvatar = async () => {
		const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
		if (status !== "granted") {
			toastRef.current.show("Debes permitir el acceso a la galeria", 4000);
		} else {
			const result = await ImagePicker.launchImageLibraryAsync({
				allowsEditing: true,
				aspect: [4, 3],
			});
			if (result.canceled) {
				toastRef.current.show("Has cerrado la selección de imágenes");
			} else {
				subirImagen(result.uri)
					.then(() => {
						updatePhotoUrl();
					})
					.catch((error) => {
						console.log(error);
						toastRef.current.show("Error al actualizar el avatar.");
					});
			}
		}
	};

	const subirImagen = async (uri) => {
		setCargando(true);
		toastRef.current.show("Realizando cambios ...");
		const response = await fetch(uri);
		const blob = await response.blob();
		const ref = firebase.storage().ref().child(`avatar/${uid}`);
		return ref.put(blob);
	};

	const updatePhotoUrl = () => {
		firebase
			.storage()
			.ref(`avatar/${uid}`)
			.getDownloadURL()
			.then(async (response) => {
				const update = {
					photoURL: response,
				};
				await firebase.auth().currentUser.updateProfile(update);
				setCargando(false);
			})
			.catch(() => {
				toastRef.current.show("Error al actualizar el avatar.");
			});
	};

	return (
		<View style={styles.viewUserInfo}>
			<Avatar
				rounded
				size="large"
				onPress={cambiarAvatar}
				style={styles.userInfoAvatar}
				source={
					!avatarError && photoURL && photoURL !== ''
						? { uri: photoURL }
						: require("../../../assets/img/avatar-default.jpeg")
				}
				onError={() => setAvatarError(true)}
			>
				<Avatar.Accessory size={24} />
			</Avatar>
			<View>
				<Text style={styles.displayName}>
					{displayName ? displayName : "Anónimo"}
				</Text>
				<Text>{email}</Text>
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
				{avatarError && (
					<Text style={{ color: 'red', marginTop: 5 }}>
						No se pudo cargar el avatar, mostrando imagen por defecto.
					</Text>
				)}
			</View>
		</View>
	);
}

	const subirImagen = async (uri) => {
		/*Dado que el proceso de carga de imagen puede tardar
		emplearemos un estado que identifique cuanto se esta en espera
		o el proceso culminó*/
		setCargando(true);
		toastRef.current.show("Realizando cambios ...");
		/*La imagen cargada la procesamos como una petición fetch
		de carga de archivos a servidor (nuestro storage de firebase)*/
		const response = await fetch(uri);
		//Indicamos que el tipo de archivo enviado es blob
		const blob = await response.blob();
		/*almacenamos la imagen en el storage avatar de firebase,
		vinculandolo con la clave del usuario*/
		const ref = firebase.storage().ref().child(`avatar/${uid}`);
		/*Al procesar el envío iniciamos una promesa que
		Atrapará el objeto enviado y lo retornará para que sea
		actualizado en la ventana actual */
		return ref.put(blob);
	};
	const updatePhotoUrl = () => {
		//Realizamos una consulta del avatar actual del usuario
		firebase
			.storage()
			.ref(`avatar/${uid}`)
			.getDownloadURL()
			.then(async (response) => {
				const update = {
					photoURL: response,
				};
				await firebase.auth().currentUser.updateProfile(update);
				setCargando(false);
			})
			.catch(() => {
				toastRef.current.show("Error al actualizar el avatar.");
			});
	};
// ...existing code...
const styles = StyleSheet.create({
viewUserInfo: {
alignItems: "center",
justifyContent: "center",
flexDirection: "row",
backgroundColor: "#f2f2f2",
paddingTop: 30,
paddingBottom: 30,
},
userInfoAvatar: {
marginRight: 20,
width:70,
height:70,
marginRight:10,
},
displayName: {
fontWeight: "bold",
paddingBottom: 5,
},
});