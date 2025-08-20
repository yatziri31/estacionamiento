import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import Estacionamientos from "../screens/estacionamientos/Estacionamientos";
import Reservas from "../screens/Reservas";
import PagoDigital from "../screens/PagoDigital";
import TopEstacionamientos from "../screens/TopEstacionamientos";
import Busquedas from "../screens/Busquedas";
import RutasPerfil from "./RutasPerfil";
import RutasEstacionamiento from "./RutasEstacionamiento.js";
import RutasTopEstacionamientos from "./RutasTopEstacionamientos.js";
import CuentaUsuario from "../components/perfil/estacionamientos/CuentaUsuario";
import { Icon } from "react-native-elements";
import { Ionicons } from "@expo/vector-icons";
import { View, Image, Text } from "react-native";
import React, { useState, useEffect } from "react";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";

const Tab = createBottomTabNavigator();

// SACAMOS LA FUNCIÓN FUERA DEL COMPONENTE
function InfoEstacionamiento() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#e3f2fd' }}>
    <Icon type="material-community" name="car" size={60} color="#0066ffff" style={{ marginBottom: 20 }} />
      <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#1976d2', marginBottom: 10, textAlign: 'center' }}>
        Estacionamiento Inteligente
      </Text>
      <Text style={{ fontSize: 18, textAlign: 'center', color: '#333', marginBottom: 20 }}>
        ¡Bienvenido! Descubre cómo la tecnología transforma tu experiencia de estacionamiento:
      </Text>
      <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 20, width: '100%', elevation: 2 }}>
        <Text style={{ fontSize: 16, color: '#1976d2', fontWeight: 'bold', marginBottom: 8 }}>Beneficios:</Text>
        <Text style={{ fontSize: 15, color: '#333', marginBottom: 4 }}>• Seguridad 24/7 y cámaras inteligentes</Text>
        <Text style={{ fontSize: 15, color: '#333', marginBottom: 4 }}>• Pago digital rápido y seguro</Text>
        <Text style={{ fontSize: 15, color: '#333', marginBottom: 4 }}>• Monitoreo en tiempo real de espacios disponibles</Text>
        
      </View>
      <Text style={{ fontSize: 16, textAlign: 'center', color: '#555', marginBottom: 10 }}>
        ¡Estaciona fácil, seguro y conectado!
      </Text>
      <Image source={require('../../assets/img/park.png')} style={{ width: 120, height: 120, marginTop: 10, borderRadius: 16 }} />
    </View>
  );
}

export default function Navegacion() {
  const [login, setLogin] = useState(null);

  useEffect(() => {
    const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
      const isLoggedIn = !!user;
      console.log('🔐 Estado de autenticación:', isLoggedIn ? 'Conectado' : 'Desconectado');
      setLogin(isLoggedIn);
    });
    return () => unsubscribe();
  }, []);

  if (login === null) {
    return null; // o un loader/spinner
  }

  const initialRoute = login ? "Estacionamientos" : "Home";
  console.log('🚀 Ruta inicial configurada:', initialRoute);

  return (
    <NavigationContainer>
      <Tab.Navigator
        initialRouteName={initialRoute}
        screenOptions={({ route }) => ({
          tabBarInactiveTintColor: "#1976d2",
          tabBarActiveTintColor: "#005fa3",
          tabBarIcon: ({ color, focused }) => opciones(route, color, focused),
        })}
      >
        {login ? (
          <>
            <Tab.Screen name="Estacionamientos" component={RutasEstacionamiento} />
            <Tab.Screen name="TopEstacionamientos" component={RutasTopEstacionamientos} options={{ title: "Top" }} />
            <Tab.Screen name="Busquedas" component={Busquedas} />
            <Tab.Screen
              name="Cuenta"
              component={CuentaUsuario}
              options={{
                title: "Cuenta",
                drawerIcon: () => <Ionicons name="account-circle" size={24} />,
                headerShown: false,
              }}
            />
          </>
        ) : (
          <>
            <Tab.Screen
              name="InfoEstacionamiento"
              component={InfoEstacionamiento}
              options={{ title: "Información" }}
            />
            <Tab.Screen
              name="Home"
              component={RutasPerfil}
              options={{
                title: "Home",
                drawerIcon: () => <Ionicons name="home" size={24} />,
                headerShown: false,
              }}
            />
            <Tab.Screen name="Top Estacionamientos"
             component={TopEstacionamientos} />
          </>
        )}
      </Tab.Navigator>
    </NavigationContainer>
  );
}

function opciones(ruta, color, focused) {
  let iconName;
  switch (ruta.name) {
    case "Home":
      iconName = "home";
      break;
    case "Estacionamientos":
      iconName = "car";
      break;
    case "Disponibilidad":
      iconName = "car-estate";
      break;
    case "TopEstacionamientos":
    case "Top Estacionamientos":
      iconName = "trophy";
      break;
    case "InfoEstacionamiento":
      iconName = "information";
      break;
    case "Busquedas":
      iconName = "magnify";
      break;
    case "Cuenta":
      iconName = "account-circle";
      break;
    default:
      iconName = "help";
      break;
  }
  // Si está seleccionada, resalta el icono
  const iconSize = focused ? 32 : 26;
  const iconColor = focused ? "#ff9800" : color;
  return <Icon type="material-community" name={iconName} size={iconSize} color={iconColor} />;
}
