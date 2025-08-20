import React from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { Button } from "react-native-elements";
import {useNavigation} from "@react-navigation/native"

export default function Invitado() {
  const navegacion=useNavigation();
  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>¡Bienvenido!</Text>
      </View>
  <ScrollView centerContent={true} contentContainerStyle={styles.body}>
        <Image
          source={require("../../../assets/img/park.png")}
          resizeMethod="auto"
          style={styles.imagen}
        />
        <Text style={styles.titulo}>Ingresa a tu perfil</Text>
        <Text style={styles.parrafo}>
          Bienvenido a la aplicación de estacionamiento. Aquí podrás gestionar tus reservas, buscar estacionamientos disponibles y mucho más. Para comenzar, por favor inicia sesión o regístrate si aún no tienes una cuenta.
        </Text>
        <View>
          <Button
            title="Con un click Vive la experiencia"
            type="solid"
            buttonStyle={styles.btn}
            titleStyle={styles.btnTitle}
            onPress={() => navegacion.navigate("login")}
          />
  </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  slogan: {
    textAlign: 'center',
    color: '#1976d2',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 10,
    marginBottom: 10,
    fontFamily: 'Roboto',
  },
  leyenda: {
    color: '#1976d2',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 10,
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
    shadowOffset: { width: 0, height: 2 },
  },
  headerTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 1,
    fontFamily: 'Roboto',
  },
  body: {
    marginLeft: 30,
    marginRight: 30,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  imagen: {
    height: 220,
    width: 220,
    marginBottom: 30,
    marginTop: 20,
    alignSelf: 'center',
    borderRadius: 16,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#1976d2',
  },
  titulo: {
    fontWeight: "bold",
    fontSize: 20,
    marginBottom: 10,
    textAlign: "center",
    color: '#1976d2',
    fontFamily: 'Roboto',
  },
  parrafo: {
    textAlign: "center",
    marginBottom: 20,
    color: '#333',
    fontSize: 15,
    fontFamily: 'Roboto',
  },
  btn: {
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 10,
  },
  btnTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    fontFamily: 'Roboto',
  },
});
