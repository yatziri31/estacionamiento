import React, { useState } from "react";
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Icon, Divider } from "react-native-elements";
import Modal from "./Modal";
import CambiarNombreEstacionamiento from "./CambiarNombreEstacionamiento";
import CambiarDireccionEstacionamiento from "./CambiarDireccionEstacionamiento";
import CambiarDescripcionEstacionamiento from "./CambiarDescripcionEstacionamiento";

export default function OpcionesEstacionamientoMejorado(propiedades) {
  const { estacionamientoInfo, toastRef, setRealoadEstacionamiento } = propiedades;
  
  const [showModal, setShowModal] = useState(false);
  const [renderComponent, setRenderComponent] = useState(null);

  const selectedComponent = (key) => {
    switch (key) {
      case "nombre":
        setRenderComponent(
          <CambiarNombreEstacionamiento
            estacionamientoId={estacionamientoInfo.id}
            nombreActual={estacionamientoInfo.nombre}
            setShowModal={setShowModal}
            toastRef={toastRef}
            setRealoadEstacionamiento={setRealoadEstacionamiento}
          />
        );
        setShowModal(true);
        break;

      case "direccion":
        setRenderComponent(
          <CambiarDireccionEstacionamiento
            estacionamientoId={estacionamientoInfo.id}
            direccionActual={estacionamientoInfo.direccion}
            setShowModal={setShowModal}
            toastRef={toastRef}
            setRealoadEstacionamiento={setRealoadEstacionamiento}
          />
        );
        setShowModal(true);
        break;

      case "descripcion":
        setRenderComponent(
          <CambiarDescripcionEstacionamiento
            estacionamientoId={estacionamientoInfo.id}
            descripcionActual={estacionamientoInfo.descripcion}
            setShowModal={setShowModal}
            toastRef={toastRef}
            setRealoadEstacionamiento={setRealoadEstacionamiento}
          />
        );
        setShowModal(true);
        break;
      
      default:
        setRenderComponent(null);
        setShowModal(false);
        break;
    }
  };

  const menuOptions = [
    {
      title: "Cambiar Nombre del Estacionamiento",
      subtitle: "Modificar el nombre del estacionamiento",
      iconName: "account",
      iconType: "material-community",
      iconColor: "#1976d2",
      onPress: () => selectedComponent("nombre"),
    },
    {
      title: "Cambiar Dirección",
      subtitle: "Actualizar la ubicación del estacionamiento",
      iconName: "at",
      iconType: "material-community",
      iconColor: "#FF9800",
      onPress: () => selectedComponent("direccion"),
    },
    {
      title: "Cambiar Descripción",
      subtitle: "Modificar la descripción del estacionamiento",
      iconName: "lock",
      iconType: "material-community",
      iconColor: "#4CAF50",
      onPress: () => selectedComponent("descripcion"),
    },
  ];
  
  return (
    <ScrollView style={styles.container}>
      {/* Header con información del estacionamiento */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Icon
              name="car"
              type="material-community"
              size={40}
              color="#1976d2"
            />
          </View>
          <TouchableOpacity style={styles.editIcon}>
            <Icon
              name="pencil"
              type="material-community"
              size={16}
              color="white"
            />
          </TouchableOpacity>
        </View>
        
        <View style={styles.estacionamientoInfo}>
          <Text style={styles.estacionamientoNombre}>{estacionamientoInfo.nombre}</Text>
          <Text style={styles.estacionamientoId}>{estacionamientoInfo.id}</Text>
          <Text style={styles.estacionamientoDireccion}>{estacionamientoInfo.direccion}</Text>
        </View>
      </View>

      {/* Sección de opciones */}
      <View style={styles.optionsSection}>
        <Text style={styles.sectionTitle}>Opciones de Estacionamiento</Text>
        
        {menuOptions.map((option, index) => (
          <View key={index}>
            <TouchableOpacity
              style={styles.optionRow}
              onPress={option.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.optionLeft}>
                <View style={[styles.iconContainer, { backgroundColor: option.iconColor + '20' }]}>
                  <Icon
                    name={option.iconName}
                    type={option.iconType}
                    size={24}
                    color={option.iconColor}
                  />
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                </View>
              </View>
              <Icon
                name="chevron-right"
                type="material-community"
                size={24}
                color="#757575"
              />
            </TouchableOpacity>
            {index < menuOptions.length - 1 && <Divider style={styles.divider} />}
          </View>
        ))}
      </View>

      {/* Botón de cerrar sesión (puedes personalizarlo) */}
      <TouchableOpacity style={styles.logoutButton} activeOpacity={0.8}>
        <Text style={styles.logoutButtonText}>GESTIONAR ESTACIONAMIENTO</Text>
      </TouchableOpacity>

      {/* Modal para formularios */}
      {renderComponent && (
        <Modal isVisible={showModal} setIsVisible={setShowModal}>
          {renderComponent}
        </Modal>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  header: {
    backgroundColor: "white",
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  avatarContainer: {
    position: "relative",
    marginRight: 20,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#e3f2fd",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#1976d2",
  },
  editIcon: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#1976d2",
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "white",
  },
  estacionamientoInfo: {
    flex: 1,
  },
  estacionamientoNombre: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1976d2",
    marginBottom: 5,
  },
  estacionamientoId: {
    fontSize: 14,
    color: "#757575",
    marginBottom: 5,
    fontFamily: "monospace",
  },
  estacionamientoDireccion: {
    fontSize: 16,
    color: "#333",
    marginBottom: 5,
  },
  optionsSection: {
    backgroundColor: "white",
    marginTop: 20,
    marginHorizontal: 20,
    borderRadius: 15,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
  },
  optionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 3,
  },
  optionSubtitle: {
    fontSize: 14,
    color: "#757575",
  },
  divider: {
    backgroundColor: "#e0e0e0",
    height: 1,
    marginLeft: 63,
  },
  logoutButton: {
    backgroundColor: "#1976d2",
    margin: 20,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  logoutButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
});
