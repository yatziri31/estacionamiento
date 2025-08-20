import React, { useEffect, useState } from 'react';
import Navegacion from './app/navigations/Navegacion';
import { firebaseApp } from './app/utils/firebase';
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    firebase.auth().signOut()
      .then(() => {
        console.log("Sesión cerrada");
        setLoading(false);
      })
      .catch((error) => {
        console.log("Error al cerrar sesión", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    // Puedes poner un splash o loader aquí si quieres
    return null; 
  }

  return <Navegacion />;
}
