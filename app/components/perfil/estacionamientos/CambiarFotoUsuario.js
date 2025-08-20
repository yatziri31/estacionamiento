import React, { useState } from "react";
import { StyleSheet, View, Text } from "react-native";
import { Button, Icon } from "react-native-elements";
import * as ImagePicker from "expo-image-picker";
import { firebaseApp } from "../../../utils/firebase";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/storage";

export default function CambiarFotoUsuario({
  setShowModal,
  toastRef,
  setRealoadUserInfo,
  userInfo,
}) {
  const [loading, setLoading] = useState(false);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permisos requeridos",
        "Necesitamos acceso a tu galería para seleccionar una foto de perfil."
      );
      return false;
    }
    return true;
  };

  const selectImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        maxWidth: 400,
        maxHeight: 400,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        // Subir la foto automáticamente cuando se selecciona
        await uploadImage(result.assets[0]);
      }
    } catch (error) {
      console.log("Error al seleccionar imagen:", error);
      toastRef.current.show("Error al seleccionar la imagen", 3000);
    }
  };



  const uploadImage = async (imageToUpload) => {
    if (!imageToUpload) {
      toastRef.current.show("Error al procesar la imagen", 3000);
      return;
    }

    setLoading(true);
    try {
      const user = firebase.auth().currentUser;
      if (!user) {
        toastRef.current.show("Usuario no autenticado", 3000);
        return;
      }

      // Convertir la imagen a blob
      const response = await fetch(imageToUpload.uri);
      const blob = await response.blob();

      // Subir a Firebase Storage
      const storageRef = firebase.storage().ref();
      const imageRef = storageRef.child(`profile_photos/${user.uid}.jpg`);
      
      await imageRef.put(blob);
      const downloadURL = await imageRef.getDownloadURL();

      // Actualizar el perfil del usuario
      await user.updateProfile({
        photoURL: downloadURL,
      });

      toastRef.current.show("Foto de perfil actualizada correctamente", 3000);
      setRealoadUserInfo(true);
      setShowModal(false);

    } catch (error) {
      console.log("Error al subir imagen:", error);
      toastRef.current.show("Error al subir la imagen", 3000);
    } finally {
      setLoading(false);
    }
  };



  return (
    <View style={styles.container}>
      <Text style={styles.title}>Cambiar Foto de Perfil</Text>
      
      {/* Mensaje informativo */}
      <View style={styles.infoContainer}>
        <Icon
          name="information"
          type="material-community"
          size={24}
          color="#1976d2"
          style={styles.infoIcon}
        />
        <Text style={styles.infoText}>
          Selecciona una foto de tu galería y se actualizará automáticamente
        </Text>
      </View>

      {/* Botón de selección */}
      <Button
        title="Seleccionar Foto de Galería"
        icon={{
          name: "image",
          type: "material-community",
          size: 20,
          color: "white",
        }}
        buttonStyle={[styles.button, styles.galleryButton]}
        onPress={selectImage}
        disabled={loading}
        loading={loading}
      />

      {/* Botón de cancelar */}
      <Button
        title="Cancelar"
        buttonStyle={[styles.button, styles.cancelButton]}
        onPress={() => setShowModal(false)}
        disabled={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#1976d2",
  },
  infoContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e3f2fd",
    padding: 15,
    borderRadius: 8,
    marginBottom: 25,
  },
  infoIcon: {
    marginRight: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: "#1976d2",
    lineHeight: 20,
  },
  button: {
    paddingVertical: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  galleryButton: {
    backgroundColor: "#2196F3",
  },
  cancelButton: {
    backgroundColor: "#757575",
  },
});
