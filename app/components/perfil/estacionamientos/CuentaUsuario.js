import React, { useState, useRef, useEffect } from "react";
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, SafeAreaView, StatusBar, Image } from "react-native";
import { Icon, Divider } from "react-native-elements";
import Toast from "react-native-easy-toast";
import Modal from "./Modal";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import CambiarNombreUsuario from "./CambiarNombreUsuario";
import CambiarEmailUsuario from "./CambiarEmailUsuario";
import CambiarPasswordUsuario from "./CambiarPasswordUsuario";
import CambiarFotoUsuario from "./CambiarFotoUsuario";

export default function CuentaUsuario() {
  const toastRef = useRef();
  const [realoadUserInfo, setRealoadUserInfo] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [renderComponent, setRenderComponent] = useState(null);
  const [userInfo, setUserInfo] = useState({
    displayName: "yatziri",
    uid: "DOBaQiOs81Vvagf..",
    email: "yatziricalderon961@gmail.com",
    photoURL: null
  });

  // Función para obtener la información actualizada del usuario
  const getUserInfo = async () => {
    try {
      const user = firebase.auth().currentUser;
      if (user) {
        const updatedUserInfo = {
          displayName: user.displayName || "Usuario",
          uid: user.uid,
          email: user.email || "",
          photoURL: user.photoURL
        };
        setUserInfo(updatedUserInfo);
      }
    } catch (error) {
      console.log("Error al obtener información del usuario:", error);
    }
  };

  // Efecto para cargar la información del usuario
  useEffect(() => {
    getUserInfo();
    
    // Escuchar cambios en el estado de autenticación
    const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
      if (user) {
        getUserInfo();
      }
    });

    return () => unsubscribe();
  }, []);

  // Efecto para recargar cuando cambie realoadUserInfo
  useEffect(() => {
    if (realoadUserInfo) {
      getUserInfo();
      setRealoadUserInfo(false);
    }
  }, [realoadUserInfo]);

  const selectedComponent = (key) => {
    switch (key) {
      case "foto":
        setRenderComponent(
          <CambiarFotoUsuario
            setShowModal={setShowModal}
            toastRef={toastRef}
            setRealoadUserInfo={setRealoadUserInfo}
            userInfo={userInfo}
          />
        );
        setShowModal(true);
        break;

      case "nombre":
        setRenderComponent(
          <CambiarNombreUsuario
            nombreActual={userInfo.displayName}
            setShowModal={setShowModal}
            toastRef={toastRef}
            setRealoadUserInfo={setRealoadUserInfo}
          />
        );
        setShowModal(true);
        break;

      case "email":
        setRenderComponent(
          <CambiarEmailUsuario
            emailActual={userInfo.email}
            setShowModal={setShowModal}
            toastRef={toastRef}
            setRealoadUserInfo={setRealoadUserInfo}
          />
        );
        setShowModal(true);
        break;

      case "password":
        setRenderComponent(
          <CambiarPasswordUsuario
            setShowModal={setShowModal}
            toastRef={toastRef}
            setRealoadUserInfo={setRealoadUserInfo}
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
      title: "Cambiar Nombre y Apellidos",
      subtitle: "Modificar tu nombre completo",
      iconName: "account",
      iconType: "material-community",
      iconColor: "#1976d2",
      onPress: () => selectedComponent("nombre"),
    },
    {
      title: "Cambiar Email",
      subtitle: "Actualizar tu correo electrónico",
      iconName: "at",
      iconType: "material-community",
      iconColor: "#FF9800",
      onPress: () => selectedComponent("email"),
    },
    {
      title: "Cambiar contraseña",
      subtitle: "Modificar tu contraseña de acceso",
      iconName: "lock",
      iconType: "material-community",
      iconColor: "#4CAF50",
      onPress: () => selectedComponent("password"),
    },
  ];
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      
      {/* Header con título */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cuenta</Text>
      </View>

      {/* Información del usuario */}
      <View style={styles.userInfoSection}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            {userInfo.photoURL ? (
              <Image
                source={{ uri: userInfo.photoURL }}
                style={styles.avatarImage}
              />
            ) : (
              <Icon
                name="account"
                type="material-community"
                size={40}
                color="#1976d2"
              />
            )}
          </View>
          <TouchableOpacity 
            style={styles.editIcon}
            onPress={() => selectedComponent("foto")}
          >
            <Icon
              name="pencil"
              type="material-community"
              size={16}
              color="white"
            />
          </TouchableOpacity>
        </View>
        
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{userInfo.displayName}</Text>
          <Text style={styles.userId}>{userInfo.uid}</Text>
          <Text style={styles.userEmail}>{userInfo.email}</Text>
        </View>
      </View>

      {/* Sección de opciones */}
      <View style={styles.optionsSection}>
        <Text style={styles.sectionTitle}>Opciones de Cuenta</Text>
        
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

      {/* Botón de cerrar sesión */}
      <TouchableOpacity 
        style={styles.logoutButton} 
        activeOpacity={0.8}
        onPress={async () => {
          try {
            await firebase.auth().signOut();
            console.log("✅ Sesión cerrada exitosamente");
            toastRef.current.show("Sesión cerrada exitosamente", 2000);
          } catch (error) {
            console.error("❌ Error al cerrar sesión:", error);
            toastRef.current.show("Error al cerrar sesión", 2000);
          }
        }}
      >
        <Text style={styles.logoutButtonText}>CERRAR SESIÓN</Text>
      </TouchableOpacity>

      {/* Modal para formularios */}
      {renderComponent && (
        <Modal isVisible={showModal} setIsVisible={setShowModal}>
          {renderComponent}
        </Modal>
      )}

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
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  userInfoSection: {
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
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 40,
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
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1976d2",
    marginBottom: 5,
  },
  userId: {
    fontSize: 14,
    color: "#757575",
    marginBottom: 5,
    fontFamily: "monospace",
  },
  userEmail: {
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
