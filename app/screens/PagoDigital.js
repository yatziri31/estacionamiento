import React, { useState } from "react";
import { View, Text, StyleSheet, Alert, ScrollView, RefreshControl } from "react-native";
import { Picker } from "@react-native-picker/picker";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Button, Card, Icon, Input } from "react-native-elements";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import "firebase/compat/firestore";
import { firebaseApp } from "../utils/firebase";
import { useNavigation, useRoute } from '@react-navigation/native';

export default function RegistroPago() {
  const valoresIniciales = {
    tipoAuto: "auto chico",
    monto: "$20",
    referencia: "",
    comprobante: null,
    mensajePago: ""
  };

  const [tipoAuto, setTipoAuto] = useState(valoresIniciales.tipoAuto);
  const [monto, setMonto] = useState(valoresIniciales.monto);
  const [referencia, setReferencia] = useState(valoresIniciales.referencia);
  const [comprobante, setComprobante] = useState(valoresIniciales.comprobante);
  const [mensajePago, setMensajePago] = useState(valoresIniciales.mensajePago);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const route = useRoute();

  const limpiarCampos = () => {
    setTipoAuto(valoresIniciales.tipoAuto);
    setMonto(valoresIniciales.monto);
    setReferencia(valoresIniciales.referencia);
    setComprobante(valoresIniciales.comprobante);
    setMensajePago(valoresIniciales.mensajePago);
  };

  const onRefresh = () => {
    setRefreshing(true);
    limpiarCampos();
    setTimeout(() => {
      setRefreshing(false);
    }, 800);
  };
  // Registrar el pago y mostrar mensaje en pantalla
  const handlePago = async () => {
    try {
      const folio = Math.floor(100000 + Math.random() * 900000);
      const fecha = new Date().toLocaleString();
      const pago = {
        referencia,
        tipoAuto,
        monto,
        fecha,
        folio,
        idEstacionamiento: route.params?.idEstacionamiento || null,
      };
      await firebaseApp.firestore().collection("pagosDigitales").add(pago);
      setComprobante(pago);
      setMensajePago("El pago se ha registrado correctamente.");
      // Llama el callback para actualizar instantáneamente en Busquedas
      if (route.params?.onPagoExitoso) {
        route.params.onPagoExitoso();
      }
    } catch (error) {
      setMensajePago("Error: No se pudo registrar el pago en Firebase");
    }
  };
  // Genera una referencia aleatoria para el pago
  const generarReferencia = () => {
    const nuevaReferencia = "REF-" + Math.floor(100000 + Math.random() * 900000);
    setReferencia(nuevaReferencia);
  };
  // ...estados ya definidos arriba con valoresIniciales...
  // ...existing code...

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Registro de Pago</Text>
        <View style={styles.divider} />

        <Text style={styles.label}>Tipo de auto</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={tipoAuto}
            style={styles.picker}
            onValueChange={(value) => setTipoAuto(value)}
            itemStyle={styles.pickerItem}
          >
            <Picker.Item label="Auto chico" value="auto chico" />
            <Picker.Item label="Auto mediano" value="auto mediano" />
            <Picker.Item label="Auto grande" value="auto grande" />
          </Picker>
        </View>

        <Text style={styles.label}>Monto</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={monto}
            style={styles.picker}
            onValueChange={(value) => setMonto(value)}
            itemStyle={styles.pickerItem}
          >
            <Picker.Item label="$20" value="$20" />
            <Picker.Item label="$35" value="$35" />
            <Picker.Item label="$50" value="$50" />
          </Picker>
        </View>

        <Text style={styles.label}>Referencia</Text>
        <Input
          placeholder="Genera tu referencia"
          value={referencia}
          disabled
          inputStyle={styles.input}
          containerStyle={styles.inputContainer}
        />
        <Button
          title="Generar referencia"
          onPress={generarReferencia}
          icon={<Icon name="barcode" type="font-awesome" color="white" />}
          buttonStyle={styles.button}
        />

        <Button
          title="Registrar Pago"
          onPress={handlePago}
          icon={<Icon name="credit-card" type="font-awesome" color="white" />}
          buttonStyle={[styles.button, { backgroundColor: '#43a047' }]}
        />

        {mensajePago !== "" && (
          <View style={styles.messageBox}>
            <Text style={{ color: mensajePago.startsWith("Error") ? "red" : "green", fontWeight: "bold", fontSize: 16 }}>{mensajePago}</Text>
          </View>
        )}
        {comprobante && (
          <View style={styles.comprobanteBox}>
            <View style={styles.divider} />
            <Text>Referencia: {comprobante.referencia}</Text>
            <Text>Pago registrado para: {comprobante.tipoAuto}</Text>
            <Text>Monto: {comprobante.monto}</Text>
            <Text>Fecha: {comprobante.fecha}</Text>
          </View>
        )}
      </View>
    </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
    backgroundColor: '#eaf3fb',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 28,
    shadowColor: '#1976d2',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.13,
    shadowRadius: 16,
    elevation: 8,
    alignSelf: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 27,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 18,
    color: '#1976d2',
    letterSpacing: 1.2,
    fontFamily: 'Roboto',
  },
  divider: {
    height: 2,
    backgroundColor: '#cfd8dc',
    marginVertical: 16,
    borderRadius: 2,
  },
  label: {
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
    color: '#222',
    letterSpacing: 0.7,
    fontFamily: 'Roboto',
  },
  pickerContainer: {
    borderWidth: 2,
    borderColor: '#b0bec5',
    borderRadius: 22,
    marginBottom: 20,
    backgroundColor: '#f7fbff',
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  picker: {
    height: 54,
    width: '100%',
    color: '#333',
    backgroundColor: 'transparent',
    borderRadius: 22,
    fontSize: 18,
  },
  pickerItem: {
    fontSize: 16,
    color: '#333',
  },
  inputContainer: {
    marginBottom: 20,
    width: '100%',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#b0bec5',
    backgroundColor: '#f7fbff',
    paddingHorizontal: 12,
  },
  input: {
    fontSize: 18,
    color: '#333',
    paddingVertical: 12,
    borderRadius: 22,
    fontFamily: 'Roboto',
  },
  button: {
    backgroundColor: '#1976d2',
    borderRadius: 22,
    paddingVertical: 16,
    marginBottom: 16,
    elevation: 3,
  },
  messageBox: {
    marginTop: 18,
    marginBottom: 12,
    alignItems: 'center',
  },
  comprobanteBox: {
    marginTop: 16,
    alignItems: 'center',
  },
});
