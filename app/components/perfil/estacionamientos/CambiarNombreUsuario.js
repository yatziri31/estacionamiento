import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Input } from "react-native-elements";
import { isEmpty } from "lodash";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import FormularioBase from "./FormularioBase";
import InputBase from "./InputBase";
import TituloBase from "./TituloBase";

export default function CambiarNombreUsuario({
  nombreActual,
  setShowModal,
  toastRef,
  setRealoadUserInfo,
}) {
  const [nombre, setNombre] = useState(nombreActual);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (isEmpty(nombre)) {
      toastRef.current.show("El nombre no puede estar vacío", 3000);
      return;
    }

    if (nombre === nombreActual) {
      toastRef.current.show("El nombre es igual al actual", 3000);
      return;
    }

    setLoading(true);
    try {
      const user = firebase.auth().currentUser;
      if (user) {
        await user.updateProfile({
          displayName: nombre,
        });

        toastRef.current.show("Nombre actualizado correctamente", 3000);
        setRealoadUserInfo(true);
        setShowModal(false);
      } else {
        toastRef.current.show("Usuario no autenticado", 3000);
      }
    } catch (error) {
      toastRef.current.show("Error al actualizar el nombre", 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormularioBase
      onCancel={() => setShowModal(false)}
      onSubmit={onSubmit}
      loading={loading}
    >
      <TituloBase>Cambiar Nombre y Apellidos</TituloBase>
      
      <InputBase
        placeholder="Nuevo nombre completo"
        value={nombre}
        onChangeText={(text) => setNombre(text)}
        autoFocus
      />
    </FormularioBase>
  );
}

// Los estilos ahora están en los componentes base
