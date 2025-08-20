

import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from "react-native";
import { Icon } from "react-native-elements";
import { useNavigation } from "@react-navigation/native";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";

export default function Estacionamientos() {
  const navegacion = useNavigation();
  const [estacionamientos, setEstacionamientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLogged, setUserLogged] = useState(false);

  useEffect(() => {
    const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
      setUserLogged(!!user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = firebase
      .firestore()
      .collection("estacionamientos")
      .orderBy("fechaCreacion", "desc")
      .onSnapshot((snapshot) => {
        const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setEstacionamientos(docs);
        setLoading(false);
      });
    return () => unsubscribe();
  }, []);

  const renderItem = ({ item }) => (
    <TouchableOpacity onPress={() => navegacion.navigate("detalle-estacionamiento", { id: item.id, origen: 'estacionamientos' })}>
        <View style={styles.card}>
          {(() => {
            const url = item.imagenes && item.imagenes.length > 0 ? item.imagenes[0] : undefined;
            return (
              <Image
                source={{ uri: url ? url : 'https://firebasestorage.googleapis.com/v0/b/utn231064ti.appspot.com/o/estacionamiento%2Fdefault.png?alt=media' }}
                style={styles.imagen}
                resizeMode="cover"
              />
            );
          })()}
          <View style={styles.info}>
            <Text style={styles.nombre}>{item.nombre}</Text>
            <Text style={styles.direccion}>{item.direccion}</Text>
            <Text style={styles.descripcion}>{item.descripcion}</Text>
          </View>
        </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.vista}>
      {/* Banner eliminado */}
      {userLogged && (
        <>
          {/* Botón de agregar estacionamiento (plus-circle) en la esquina inferior izquierda */}
          <TouchableOpacity
            style={styles.fabLeft}
            onPress={() => navegacion.navigate("agregar-est")}
            activeOpacity={0.85}
          >
            <View style={styles.fabButtonBlue}>
              <Icon
                name="plus"
                type="feather"
                color="#fff"
                size={28}
              />
            </View>
          </TouchableOpacity>

        </>
      )}
      <FlatList
        data={estacionamientos}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={loading ? (
          <Text style={styles.loadingText}>Cargando estacionamientos, por favor espera...</Text>
        ) : (
          <Text style={styles.emptyText}>No hay estacionamientos registrados aún. ¡Sé el primero en agregar uno y ayuda a la comunidad!</Text>
        )}
        contentContainerStyle={{ paddingBottom: 80 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  slogan: {
    color: '#e3f2fd',
    fontSize: 15,
    fontFamily: 'Roboto',
    marginTop: 6,
    marginBottom: 2,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  loadingText: {
    color: '#1976d2',
    fontSize: 16,
    fontFamily: 'Roboto',
    textAlign: 'center',
    marginTop: 24,
  },
  emptyText: {
    color: '#0074D9',
    fontSize: 16,
    fontFamily: 'Roboto',
    textAlign: 'center',
    marginTop: 24,
    fontWeight: 'bold',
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
  fabButtonBlue: {
    backgroundColor: '#1976d2',
    borderRadius: 32,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1976d2',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 6,
  },
  imagen: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 16,
    backgroundColor: '#b3d1f7',
    borderWidth: 2,
    borderColor: '#0074D9',
  },
  vista: {
    flex: 1,
    backgroundColor: "#eaf3fb", // azul muy claro
    fontFamily: 'Roboto',
  },
  // ...eliminado btn...
  card: {
    flexDirection: "row",
    backgroundColor: "#f0f6ff", // azul claro
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 14,
    elevation: 3,
    alignItems: "center",
    shadowColor: '#0074D9',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  info: {
    flex: 1,
  },
  nombre: {
    fontWeight: "bold",
    fontSize: 18,
    color: '#0074D9',
    fontFamily: 'Roboto',
    marginBottom: 2,
  },
  fabLeft: {
    position: "absolute",
    left: 18,
    bottom: 18,
    zIndex: 20,
    elevation: 4,
  },
  fabRight: {
    position: "absolute",
    right: 18,
    bottom: 18,
    zIndex: 20,
    elevation: 4,
  },
  direccion: {
    color: "#005fa3",
    fontSize: 14,
    fontFamily: 'Roboto',
    marginBottom: 2,
  },
  descripcion: {
    color: "#3b5998",
    fontSize: 13,
    fontFamily: 'Roboto',
    marginTop: 2,
  },
});
