import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, View, Text, Button, Image } from "react-native";
import Toast from "react-native-easy-toast";
import firebase from "firebase/compat/app";
//Importamos el componente de información del usuario
import InfoUsuario from "../../components/perfil/infoUsuario";
export default function Logged(){
const [userInfo, setUserInfo] = useState(null);
const [realoadUserInfo, setRealoadUserInfo] = useState(false);
const [cargando, setCargando]=useState(false);
const toastRef = useRef();
useEffect(() => {
(async () => {
//recuperamos los datos del usuario
const user = await firebase.auth().currentUser;
//actualizamos el estado de user con los datos recuperados
setUserInfo(user);
})();
setRealoadUserInfo(false);
}, [realoadUserInfo]);
	return (
		<View style={styles.viewUserInfo}>
			{userInfo ? (
				<InfoUsuario
					userInfo={userInfo}
					toastRef={toastRef}
					setCargando={setCargando}
				/>
			) : (
				<Text style={{ textAlign: 'center', marginTop: 40 }}>
					No hay usuario autenticado.
				</Text>
			)}
			<Toast ref={toastRef} position="center" opacity={0.9} />
		</View>
	);
}
const styles = StyleSheet.create({
viewUserInfo: {
minHeight: "100%",
backgroundColor: "#f2f2f2",
},
});