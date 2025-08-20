import React, { useState, useRef } from "react";
import { StyleSheet, View, ScrollView, Dimensions } from "react-native";
import { Input, Icon, Button, Image } from "react-native-elements";
import Toast from "react-native-easy-toast";
import * as ImagePicker from "expo-image-picker";
import { isEmpty } from "lodash";
import { firebaseApp } from "../../utils/firebase";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import "firebase/compat/storage";

const db = firebase.firestore(firebaseApp);
const WidthScreen = Dimensions.get("window").width;

export default function FormEstacionamiento() {
  const toastRef = useRef();
  const [imagenes, setImagenes] = useState([]);
  const [nombre, setNombre] = useState("");
  const [direccion, setDireccion] = useState("");
  const [descripcion, setDescripcion] = useState("");

  // Seleccionar imagen
  const seleccionarImagen = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      toastRef.current.show("Debes permitir el acceso a la galería", 3000);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (result.canceled) {
      toastRef.current.show("Debes seleccionar una imagen", 3000);
    } else {
      setImagenes([...imagenes, result.assets[0].uri]);
    }
  };

  // Subir imágenes a Firebase Storage
  const subirImagenesStorage = async () => {
    const imagenesBlob = [];

    for await (const uri of imagenes) {
      const response = await fetch(uri);
      const blob = await response.blob();
      const ref = firebase
        .storage()
        .ref()
        .child(`estacionamiento/${Date.now()}`);
      await ref.put(blob);
      const url = await ref.getDownloadURL();
      imagenesBlob.push(url);
    }

    return imagenesBlob;
  };

  // Guardar en Firestore
  const onSubmit = async () => {
    if (isEmpty(nombre) || isEmpty(direccion) || isEmpty(descripcion)) {
      toastRef.current.show("Todos los campos son obligatorios", 3000);
      return;
    }
    if (imagenes.length === 0) {
      toastRef.current.show("Debes subir al menos una imagen", 3000);
      return;
    }

    try {
      const imagenesSubidas = await subirImagenesStorage();
      // una vez cargadas las imágenes en el storage se procede a almacenar
      db.collection("estacionamientos")
        .add({
          nombre: nombre,
          direccion: direccion,
          descripcion: descripcion,
          imagenes: imagenesSubidas, // referenciamos las imagenes retornadas del storage
          rating: 0,
          ratingTotal: 0,
          votos: 0,
          fechaCreacion: new Date(),
          creadoPor: firebase.auth().currentUser ? firebase.auth().currentUser.uid : null,
        })
        .then(() => {
          toastRef.current.show("Estacionamiento registrado con éxito", 3000);
          setNombre("");
          setDireccion("");
          setDescripcion("");
          setImagenes([]);
        })
        .catch(() => {
          toastRef.current.show("No es posible registrar el estacionamiento", 3000);
        });
    } catch (error) {
      toastRef.current.show("Error al guardar el estacionamiento", 3000);
    }
  };

  return (
    <ScrollView style={styles.viewContainer}>
      <ImagenPrincipal imagen={imagenes[0]} />

      <View style={styles.viewForm}>
        <Input
          placeholder="Nombre del estacionamiento"
          containerStyle={styles.inputForm}
          onChangeText={(text) => setNombre(text)}
          value={nombre}
        />
        <Input
          placeholder="Dirección"
          containerStyle={styles.inputForm}
          onChangeText={(text) => setDireccion(text)}
          value={direccion}
        />
        <Input
          placeholder="Descripción"
          containerStyle={styles.inputForm}
          multiline
          onChangeText={(text) => setDescripcion(text)}
          value={descripcion}
        />

        <View style={styles.vistaImagenes}>
          <Icon
            type="material-community"
            name="camera"
            color="#7a7a7a"
            containerStyle={styles.icono}
            onPress={seleccionarImagen}
          />
        </View>

        <Button
          title="Registrar Estacionamiento"
          buttonStyle={styles.btn}
          onPress={onSubmit}
        />
      </View>

      <Toast ref={toastRef} position="center" opacity={0.9} />
    </ScrollView>
  );
}

function ImagenPrincipal({ imagen }) {
  return (
    <View style={styles.foto}>
      <Image
        source={
          imagen
            ? { uri: imagen }
            : require("../../../assets/img/no-encontrada.png")
        }
        style={{ width: WidthScreen, height: 200 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  viewContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  viewForm: {
    marginHorizontal: 18,
    marginTop: 10,
    backgroundColor: '#f0f6ff',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#1976d2',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  inputForm: {
    marginBottom: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 6,
  },
  btn: {
    backgroundColor: "#1976d2",
    margin: 20,
    borderRadius: 8,
    paddingVertical: 12,
  },
  foto: {
    alignItems: "center",
    height: 200,
    marginBottom: 20,
  },
  vistaImagenes: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 20,
  },
  icono: {
    marginRight: 10,
    backgroundColor: '#eaf3fb',
    borderRadius: 20,
    padding: 8,
  },
});
