import React, { useState, useRef } from "react";
import { StyleSheet, View, Text, SafeAreaView, StatusBar, TouchableOpacity } from "react-native";
import { Icon } from "react-native-elements";
import Toast from "react-native-easy-toast";
import OpcionesEstacionamientoMejorado from "./OpcionesEstacionamientoMejorado";

export default function CuentaEstacionamiento() {
  const toastRef = useRef();
  const [realoadEstacionamiento, setRealoadEstacionamiento] = useState(false);

  // Información del estacionamiento (puedes obtenerla de Firebase)
  const estacionamientoInfo = {
    id: "EST-2024-001",
    nombre: "Estacionamiento Centro Comercial Plaza Mayor",
    direccion: "Av. Juan Pablo Segundo #123, Col. Centro",
    descripcion: "Estacionamiento seguro y amplio en el corazón de la ciudad con vigilancia 24/7",
    rating: 4.5,
    imagenes: ["url_imagen_1", "url_imagen_2"],
    capacidad: 150,
    precioHora: 25
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      
      {/* Header con hamburger menu y título */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.menuButton}>
          <Icon
            name="menu"
            type="material-community"
            size={24}
            color="#333"
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cuenta</Text>
      </View>

      {/* Componente principal de opciones de estacionamiento */}
      <OpcionesEstacionamientoMejorado
        estacionamientoInfo={estacionamientoInfo}
        toastRef={toastRef}
        setRealoadEstacionamiento={setRealoadEstacionamiento}
      />

      {/* Toast para mostrar mensajes */}
      <Toast ref={toastRef} position="center" opacity={0.9} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  menuButton: {
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
});

