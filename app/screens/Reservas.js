import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { Icon, Button, Card } from 'react-native-elements';
import { firebaseApp } from '../utils/firebase';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';

// Librería MQTT para JS - Usando paho-mqtt que es 100% compatible con React Native
const Paho = require("paho-mqtt");

// Crear un wrapper compatible con la API de mqtt
const mqtt = {
  connect: (url, options) => {
    console.log("🔌 Conectando con paho-mqtt a:", url);
    
    // Extraer host y puerto de la URL
    const host = url.replace('wss://', '').replace('ws://', '').split(':')[0];
    const port = parseInt(url.split(':')[2] || '443');
    
    // Crear cliente Paho MQTT
    const client = new Paho.Client(host, port, options.clientId || `ClienteWeb_${Math.random().toString(16).substr(2, 8)}`);
    
    // Agregar métodos compatibles
    client.connected = false;
    client.end = () => client.disconnect();
    
    return client;
  }
};

// Realizamos la conexión a nuestra base de datos Firebase
const db = firebase.firestore(firebaseApp);

export default function ConexionArduino({ navigation }) {
  // Estado para controlar la conexión MQTT
  const [isConnected, setIsConnected] = useState(false);
  
  // Estado para mostrar si está intentando conectar
  const [isConnecting, setIsConnecting] = useState(false);
  
  // Estado para almacenar datos recibidos del Arduino/ESP32
  const [arduinoData, setArduinoData] = useState(null);
  
  // Estado para el estado de la conexión MQTT
  const [mqttStatus, setMqttStatus] = useState('Desconectado');
  
  // Estado para el estacionamiento
  const [estacionamiento, setEstacionamiento] = useState({
    libres: 0,
    ocupados: 0
  });

  // Estado para mostrar si está guardando en Firebase
  const [isSaving, setIsSaving] = useState(false);

  // Referencia al cliente MQTT
  const [client, setClient] = useState(null);

  // Datos de conexión MQTT (ajusta si usas WebSocket o TCP)
  const options = {
    connectTimeout: 4000,
    clientId: "ClienteWeb_" + Math.random().toString(16).substr(2, 8),
    keepalive: 60,
    clean: true,
    username: "deserthair844",
    password: "xZJa0YUbzqZJYoxU"
  };

  // URLs posibles (elige la que uses en tu servidor shiftr.io)
  // Usualmente shiftr.io usa mqtts o ws seguros, aquí un ejemplo WebSocket:
  const WebSocket_URL = "wss://deserthair844.cloud.shiftr.io:443";  // WebSocket seguro
  const MQTT_URL = "mqtt://deserthair844.cloud.shiftr.io:1883";    // TCP sin TLS

  // Función para guardar datos en Firebase
  const saveToFirebase = useCallback(async (estado) => {
    console.log('🔄 Iniciando saveToFirebase con estado:', estado);
    console.log('🔄 isConnected:', isConnected);
    
    // ✅ NO verificar isConnected aquí - solo verificar que tengamos datos válidos
    if (!estado || typeof estado.libres !== 'number' || typeof estado.ocupados !== 'number') {
      console.log('❌ No se puede guardar: datos inválidos');
      return;
    }
    
    setIsSaving(true);
    try {
      console.log('🔄 Creando timestamp...');
      const timestamp = firebase.firestore.FieldValue.serverTimestamp();
      
      const dataToSave = {
        libres: estado.libres,
        ocupados: estado.ocupados,
        total: estado.libres + estado.ocupados,
        timestamp: timestamp,
        fecha: new Date().toISOString(),
        dispositivo: 'ESP32_Arduino',
        topic: 'estacionamiento/estado'
      };

      console.log('🔄 Datos a guardar:', dataToSave);
      console.log('🔄 Intentando guardar en colección estacionamiento...');

      // Guardar en la colección 'estacionamiento'
      const docRef = await db.collection('estacionamiento').add(dataToSave);
      console.log('✅ Documento creado con ID:', docRef.id);
      
      console.log('🔄 Actualizando estado actual...');
      
      // También actualizar el documento de estado actual
      await db.collection('estado_actual').doc('estacionamiento').set({
        ...dataToSave,
        ultima_actualizacion: timestamp
      }, { merge: true });
      
      console.log('✅ Estado actual actualizado en Firebase');
      
      Alert.alert(
        'Éxito', 
        `Datos guardados en Firebase\nID: ${docRef.id}\nLibres: ${estado.libres}\nOcupados: ${estado.ocupados}`
      );
      
    } catch (error) {
      console.error('❌ Error guardando en Firebase:', error);
      console.error('❌ Detalles del error:', error.message);
      console.error('❌ Código del error:', error.code);
      Alert.alert('Error', `No se pudieron guardar los datos en Firebase:\n${error.message}`);
    } finally {
      setIsSaving(false);
    }
  }, []);

  // Función para conectar con el broker MQTT
  const connectToMQTT = () => {
    // Verificar que la librería MQTT esté disponible
    if (!mqtt || typeof mqtt.connect !== 'function') {
      console.error("❌ mqtt.connect no está disponible");
      Alert.alert(
        'Error de Librería MQTT',
        'La librería MQTT no se importó correctamente. Por favor, reinstala la librería.',
        [{ text: 'OK' }]
      );
      return;
    }

    setIsConnecting(true);
    setMqttStatus('Conectando...');
    
    try {
      // Conectar al broker usando WebSocket seguro (recomendado para apps web)
      const mqttClient = mqtt.connect(WebSocket_URL, options);
      setClient(mqttClient);

      // Configurar callbacks para paho-mqtt
      mqttClient.onConnectionLost = (responseObject) => {
        console.log("❌ Conexión perdida:", responseObject.errorMessage);
        mqttClient.connected = false;
        setIsConnected(false);
        setMqttStatus('Conexión perdida');
        Alert.alert('Conexión Perdida', 'Se perdió la conexión MQTT');
      };

      mqttClient.onMessageArrived = (message) => {
        console.log(`📥 Mensaje recibido: ${message.payloadString}`);
        console.log(`🔗 Topic: ${message.destinationName}`);

        if (message.destinationName === "estacionamiento/estado") {
          // Mensaje JSON con estado {libres, ocupados}
          try {
            const estado = JSON.parse(message.payloadString);
            console.log(`🚗 Estado estacionamiento -> Libres: ${estado.libres}, Ocupados: ${estado.ocupados}`);
            
            setEstacionamiento(estado);
            setArduinoData({
              tipo: 'Estacionamiento',
              libres: estado.libres,
              ocupados: estado.ocupados,
              timestamp: new Date().toLocaleTimeString()
            });

            // ✅ Siempre guardar en Firebase si tenemos datos válidos
            console.log('✅ Datos válidos recibidos, guardando en Firebase...');
            saveToFirebase(estado);

          } catch (e) {
            console.error("Error parseando JSON:", e);
          }
        }
      };

      // Conectar usando paho-mqtt
      mqttClient.connect({
        useSSL: true,
        userName: options.username,
        password: options.password,
        onSuccess: () => {
          console.log("✅ Conexión exitosa con paho-mqtt");
          mqttClient.connected = true;
          setIsConnecting(false);
          setIsConnected(true);
          setMqttStatus('Conectado');
          
          // Suscribirse al topic
          mqttClient.subscribe("estacionamiento/estado");
          console.log("📡 Suscripción a estacionamiento/estado exitosa");

          Alert.alert(
            'Conexión Exitosa',
            'Se ha establecido la conexión MQTT con el broker usando paho-mqtt',
            [{ text: 'OK' }]
          );
        },
        onFailure: (error) => {
          console.log("❌ Error de conexión:", error.errorMessage);
          mqttClient.connected = false;
          setIsConnecting(false);
        setIsConnected(false);
          setMqttStatus('Error de conexión');
          Alert.alert('Error de Conexión', 'No se pudo conectar al broker MQTT');
        }
      });
      
    } catch (error) {
      console.error("Error al crear cliente MQTT:", error);
      setIsConnecting(false);
      setIsConnected(false);
      setMqttStatus('Error');
      Alert.alert('Error', 'No se pudo crear el cliente MQTT');
    }
  };

              // Función para desconectar del broker MQTT
      const disconnectMQTT = () => {
        if (client) {
          try {
            client.disconnect();
            console.log("✅ Desconectado del broker MQTT");
          } catch (error) {
            console.log("⚠️ Error al desconectar:", error);
          }
          setClient(null);
        }
        
        setIsConnected(false);
        setMqttStatus('Desconectado');
        setArduinoData(null);
        setEstacionamiento({ libres: 0, ocupados: 0 });
        
        Alert.alert(
          'Desconectado',
          'Se ha desconectado del broker MQTT',
          [{ text: 'OK' }]
        );
      };

              // Función para enviar comando al Arduino/ESP32
      const sendCommand = (command) => {
        if (!isConnected || !client) {
          Alert.alert('Error', 'Debe estar conectado al broker MQTT para enviar comandos');
          return;
        }
        
        try {
          // Publicar comando en el topic de comandos usando paho-mqtt
          const message = new Paho.Message(command);
          message.destinationName = "test/topic";
          client.send(message);
          
          console.log("✅ Comando publicado correctamente");
          Alert.alert('Comando Enviado', `Comando "${command}" enviado al Arduino/ESP32`);
    } catch (error) {
          console.error("❌ Error publicando comando:", error);
          Alert.alert('Error', 'No se pudo enviar el comando');
    }
  };

              // Limpiar conexión al desmontar el componente
  useEffect(() => {
    return () => {
          if (client) {
            try {
              client.disconnect();
              console.log("✅ Cliente MQTT desconectado al desmontar");
            } catch (error) {
              console.log("⚠️ Error al desconectar al desmontar:", error);
            }
          }
        };
      }, [client]);

              // ✅ Sincronizar isConnected con el estado real de MQTT
      useEffect(() => {
        if (client) {
          const checkConnection = () => {
            // Para paho-mqtt, verificamos si el cliente está conectado
            const isMQTTConnected = client.connected;
            if (isMQTTConnected !== isConnected) {
              console.log(`🔄 Sincronizando estado: MQTT=${isMQTTConnected}, React=${isConnected}`);
              setIsConnected(isMQTTConnected);
            }
          };

          // Verificar cada segundo
          const interval = setInterval(checkConnection, 1000);
          
          return () => clearInterval(interval);
        }
      }, [client, isConnected]);

  return (
    <ScrollView style={styles.container}>
              {/* Header eliminado - solo espacio */}
        <View style={{ height: 20 }} />

                {/* Botones de conexión/desconexión */}
          <View style={styles.buttonContainer}>
            {!isConnected ? (
              <Button
                title={isConnecting ? 'Conectando...' : 'Ver tu espacio'}
                buttonStyle={styles.connectButton}
                titleStyle={styles.buttonText}
                icon={{
                  name: 'car',
                  type: 'material-community',
                  color: 'white',
                  size: 20
                }}
                onPress={connectToMQTT}
                disabled={isConnecting}
              />
            ) : (
                              <Button
                  title="Desconéctate de tu espacio"
                  buttonStyle={styles.disconnectButton}
                  titleStyle={styles.buttonText}
                  icon={{
                    name: 'car',
                    type: 'material-community',
                    color: 'white',
                    size: 20
                  }}
                  onPress={disconnectMQTT}
                />
            )}
          </View>

          {/* Indicador de carga durante conexión */}
                      {isConnecting && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1976d2" />
                <Text style={styles.loadingText}>Estableciendo conexión MQTT...</Text>
              </View>
            )}

                {/* Tarjeta de estado de Firebase eliminada */}

      {/* Tarjeta de datos del Arduino/ESP32 */}
      {arduinoData && (
        <Card containerStyle={styles.card}>
                        <Card.Title>Datos de tu estacionamiento</Card.Title>
          <Card.Divider />
          
          <View style={styles.dataContainer}>
                            <View style={styles.dataRow}>
                  <Icon name="car" type="material-community" color="#1976d2" size={24} />
                  <Text style={styles.dataText}>
                    Espacios Libres: {arduinoData.libres}
                  </Text>
                </View>
                
                <View style={styles.dataRow}>
                  <Icon name="car-estate" type="material-community" color="#1976d2" size={24} />
                  <Text style={styles.dataText}>
                    Espacios Ocupados: {arduinoData.ocupados}
                  </Text>
                </View>
                
                <View style={styles.dataRow}>
                  <Icon name="clock-outline" type="material-community" color="#1976d2" size={24} />
                  <Text style={styles.dataText}>
                    Última lectura: {arduinoData.timestamp}
                  </Text>
                </View>
          </View>
        </Card>
      )}

      {/* Tarjeta de estado del estacionamiento */}
      <Card containerStyle={styles.card}>
        <Card.Title>Estado del Estacionamiento</Card.Title>
        <Card.Divider />
        
        <View style={styles.estacionamientoContainer}>
          <View style={styles.estacionamientoRow}>
                            <View style={styles.estacionamientoItem}>
                  <Icon name="car" type="material-community" color="#1976d2" size={32} />
                  <Text style={styles.estacionamientoNumber}>{estacionamiento.libres}</Text>
                  <Text style={styles.estacionamientoLabel}>Libres</Text>
        </View>

                <View style={styles.estacionamientoItem}>
                  <Icon name="car-estate" type="material-community" color="#1976d2" size={32} />
                  <Text style={styles.estacionamientoNumber}>{estacionamiento.ocupados}</Text>
                  <Text style={styles.estacionamientoLabel}>Ocupados</Text>
                </View>
          </View>
          
          <View style={styles.estacionamientoTotal}>
            <Text style={styles.estacionamientoTotalText}>
              Total: {estacionamiento.libres + estacionamiento.ocupados} espacios
            </Text>
          </View>
        </View>
      </Card>

      {/* Botón de Pago Digital */}
      <Card containerStyle={styles.card}>
        <Card.Title>Pago Digital</Card.Title>
        <Card.Divider />
        <Text style={styles.pagoText}>
          ¿Necesitas pagar por tu estacionamiento?
        </Text>
        <Button
          title="Ir a Pago Digital"
          buttonStyle={styles.btnPago}
          titleStyle={styles.buttonText}
          icon={{
            name: 'credit-card',
            type: 'material-community',
            color: 'white',
            size: 20
          }}
          onPress={() => navigation.navigate('PagoDigital')}
        />
      </Card>

                {/* Información del módulo eliminada */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
        backgroundColor: '#e3f2fd',
      },
  header: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
    marginBottom: 15,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  card: {
    margin: 15,
    borderRadius: 10,
    elevation: 3,
  },
  connectionInfo: {
    marginBottom: 20,
  },
  infoText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  buttonContainer: {
    marginTop: 10,
  },
        connectButton: {
        backgroundColor: '#1976d2',
        borderRadius: 8,
        paddingVertical: 12,
      },
      disconnectButton: {
        backgroundColor: '#1565c0',
        borderRadius: 8,
        paddingVertical: 12,
      },
      diagnosticButton: {
        backgroundColor: '#FF9800',
        borderRadius: 8,
        paddingVertical: 12,
        marginTop: 10,
      },
      buttonText: {
        fontSize: 16,
        fontWeight: '600',
      },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
        loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#1976d2',
      },
  commandsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  commandButton: {
    backgroundColor: '#8B4513',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginVertical: 5,
    minWidth: 100,
  },
  commandButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dataContainer: {
    marginTop: 10,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  dataText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
    flex: 1,
  },
  estacionamientoContainer: {
    marginTop: 10,
  },
  estacionamientoRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  estacionamientoItem: {
    alignItems: 'center',
    flex: 1,
  },
  estacionamientoNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  estacionamientoLabel: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  estacionamientoTotal: {
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  estacionamientoTotalText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  btnPago: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    paddingVertical: 12,
    marginTop: 10,
  },
  pagoText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 15,
    fontFamily: 'Roboto',
  },
  infoDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 10,
  },
});

