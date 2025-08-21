import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

export default function WebCompatibilityWrapper({ children }) {
  // Solo mostrar el mensaje de compatibilidad en la web
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Estacionamiento Inteligente</Text>
          <Text style={styles.subtitle}>¡Esta aplicación está optimizada para dispositivos móviles!</Text>
          
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              Para una mejor experiencia, por favor:
            </Text>
            <Text style={styles.bulletPoint}>• Escanea el código QR con la app Expo Go en tu teléfono</Text>
            <Text style={styles.bulletPoint}>• O descarga la aplicación desde Google Play Store</Text>
          </View>
          
          <Text style={styles.note}>
            Algunas funcionalidades pueden no estar disponibles en la versión web.
          </Text>
        </View>
      </View>
    );
  }
  
  // En dispositivos móviles, mostrar la app normalmente
  return children;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#e3f2fd',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    maxWidth: 500,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    color: '#333',
    marginBottom: 24,
  },
  infoBox: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 15,
    color: '#333',
    marginBottom: 8,
    paddingLeft: 8,
  },
  note: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
    textAlign: 'center',
  },
});
