import React, { useEffect, useState } from "react";
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert, Button, TextInput, TouchableOpacity, Image } from "react-native";
import { Icon } from "react-native-elements";
import { useRoute } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { firebaseApp } from '../utils/firebase';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
// import mqtt from 'mqtt'; // Comentado para evitar error de Buffer

const db = firebase.firestore(firebaseApp);

// Configuración MQTT - Comentado para evitar error de Buffer
/*
const MQTT_CONFIG = {
  server: 'deserthair844.cloud.shiftr.io',
  port: 1883,
  username: 'deserthair844',
  password: 'xZJa0YUbzqZJYoxU',
  topic: 'estacionamiento/estado'
};
*/

export default function Busquedas() {
  const route = useRoute();
  const navigation = useNavigation();
  const [estacionamientos, setEstacionamientos] = useState([]);
  const [estacionamientosFiltrados, setEstacionamientosFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLogged, setUserLogged] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  // const [mqttData, setMqttData] = useState({});
  // const [mqttClient, setMqttClient] = useState(null);
  // const [isConnected, setIsConnected] = useState(false);

  {/* Código MQTT completamente eliminado */}

  // Obtener estacionamientos reales de la base de datos
  useFocusEffect(
    React.useCallback(() => {
      const unsubscribeAuth = firebase.auth().onAuthStateChanged((user) => {
        setUserLogged(!!user);
      });

      if (firebase.auth().currentUser) {
        const unsubscribeEstacionamientos = db.collection('estacionamientos')
          .onSnapshot(snapshot => {
            const items = [];
            snapshot.forEach(doc => {
              const data = doc.data();
              items.push({
                id: doc.id,
                ...data
              });
            });
            setEstacionamientos(items);
            // NO mostrar todos los estacionamientos por defecto
            setEstacionamientosFiltrados([]);
            setLoading(false);
          }, err => {
            setLoading(false);
            Alert.alert('Error', 'No se pudo cargar la lista de estacionamientos');
          });

        return () => {
          unsubscribeAuth();
          unsubscribeEstacionamientos();
        };
      }

      return () => {
        unsubscribeAuth();
      };
    }, [])
  );

  // Filtrar estacionamientos basado en la búsqueda
  useEffect(() => {
    if (searchQuery.trim() === "") {
      // Si no hay búsqueda, no mostrar ningún estacionamiento
      setEstacionamientosFiltrados([]);
    } else {
      const filtered = estacionamientos.filter(est => 
        est.nombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        est.direccion?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setEstacionamientosFiltrados(filtered);
    }
  }, [searchQuery, estacionamientos]);

  const renderItem = ({ item }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.nombre}>{item.nombre || 'Estacionamiento'}</Text>
        <Text style={styles.direccion}>{item.direccion || 'Sin dirección'}</Text>
        
        <View style={styles.availabilityContainer}>
          <View style={styles.availabilityItem}>
            <Icon name="check-circle" type="material-community" color="#4CAF50" size={20} />
            <Text style={styles.libres}>Capacidad: {item.capacidadTotal || 'No especificada'}</Text>
          </View>
          <View style={styles.availabilityItem}>
            <Icon name="star" type="material-community" color="#FF9800" size={20} />
            <Text style={styles.ocupados}>Rating: {item.rating ? item.rating.toFixed(1) : 'Sin calificación'}</Text>
          </View>
        </View>
        
        <Text style={styles.fecha}>
          Estacionamiento disponible para búsqueda
        </Text>
        
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.btnVerDetalle}
            onPress={() => navigation.navigate('Estacionamientos', { 
              screen: 'detalle-estacionamiento',
              params: { id: item.id }
            })}
          >
            <Text style={styles.btnText}>Ver Detalle</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.btnDisponibilidad}
            onPress={() => navigation.navigate('Estacionamientos', { 
              screen: 'disponibilidad'
            })}
          >
            <Text style={styles.btnText}>Disponibilidad</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>


      {/* Barra de búsqueda */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Icon name="search" type="material" color="#666" size={24} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Busca un estacionamiento..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")} style={styles.clearButton}>
              <Icon name="close" type="material" color="#666" size={20} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.searchInfo}>
          💡 Escribe el nombre o dirección del estacionamiento que buscas
        </Text>
      </View>

      {/* Estado de conexión MQTT eliminado */}

      {/* Área principal con logo ParkTic */}
      <View style={styles.mainContentArea}>
        {userLogged ? (
          loading ? (
            <ActivityIndicator size="large" color="#1976d2" style={styles.loading} />
          ) : estacionamientosFiltrados.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Image source={require('../../assets/img/park.png')} style={styles.emptyLogo} />
            </View>
          ) : (
            <FlatList
              data={estacionamientosFiltrados}
              keyExtractor={item => item.id}
              renderItem={renderItem}
              contentContainerStyle={styles.listContainer}
            />
          )
        ) : (
          <View style={styles.noDataContainer}>
            <Icon name="account-circle" type="material" color="#1976d2" size={60} />
            <Text style={styles.noDataTitle}>¡Bienvenido!</Text>
            <Text style={styles.noDataText}>
              Para acceder a la búsqueda de estacionamientos, por favor inicia sesión o regístrate.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  noDataContainerBlue: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#1976d2',
    borderRadius: 10,
    margin: 16,
  },
  noDataTitleBlue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  noDataTextBlue: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 22,
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginHorizontal: 16,
    marginBottom: 15,
    padding: 16,
    elevation: 2,
  },
  nombre: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#222',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  libres: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  ocupados: {
    color: '#F44336',
    fontWeight: 'bold',
  },
  fecha: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  noData: {
    textAlign: 'center',
    color: '#888',
    marginTop: 40,
    fontSize: 16,
  },
  headerContainer: {
    backgroundColor: '#1976d2',
    paddingTop: 32,
    paddingBottom: 18,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 40,
  },
  noDataTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 8,
    textAlign: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    lineHeight: 22,
  },
  header: {
    paddingTop: 25,
    paddingBottom: 20,
    marginBottom: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 2,
    borderBottomColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 15,
  },
  headerLogo: {
    width: 120,
    height: 60,
    resizeMode: 'contain',
  },
  headerSubtitle: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 8,
  },
  headerInfo: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 15,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  searchIcon: {
    marginRight: 15,
    color: '#666',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  clearButton: {
    padding: 5,
  },
  searchInfo: {
    marginTop: 12,
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    paddingHorizontal: 10,
    fontStyle: 'italic',
  },
  /* Estilos MQTT eliminados */
  loading: {
    marginTop: 40,
  },
  listContainer: {
    paddingBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    minHeight: 400,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
  },
  btnVerDetalle: {
    backgroundColor: '#1976d2',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  btnDisponibilidad: {
    backgroundColor: '#4CAF50',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginLeft: 10,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  availabilityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
    marginBottom: 10,
  },
  availabilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  direccion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  libres: {
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 8,
    fontWeight: '500',
  },
  ocupados: {
    fontSize: 14,
    color: '#FF9800',
    marginLeft: 8,
    fontWeight: '500',
  },
  fecha: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIcon: {
    marginRight: 15,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 5,
    paddingVertical: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  logoTagline: {
    fontSize: 13,
    color: '#888',
    marginTop: 8,
    textAlign: 'center',
    fontStyle: 'italic',
    fontWeight: '500',
  },
  emptyLogo: {
    width: 250,
    height: 250,
    resizeMode: 'contain',
  },
  mainContentArea: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
});