import React, { useEffect, useState } from "react";
import { Button, Rating } from "react-native-elements";
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from "react-native";
import { Icon } from "react-native-elements";
import { useRoute, useNavigation, useFocusEffect } from "@react-navigation/native";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import Toast from "react-native-easy-toast";
import { map } from "lodash";

const db = firebase.firestore();

// Componente Review personalizado para DetalleEstacionamiento (CON botón de eliminar)
function ReviewWithDelete({ review, onDelete, userId }) {
	const { id, title, review: reviewText, rating, createAt, userId: reviewUserId } = review;
	const createReview = createAt && createAt.seconds ? new Date(createAt.seconds * 1000) : new Date();
	
	// Debug para confirmar que funciona
	console.log("🔍 ReviewWithDelete - userId (limpio):", userId);
	console.log("🔍 ReviewWithDelete - reviewUserId:", reviewUserId);
	console.log("🔍 ReviewWithDelete - userId type:", typeof userId);
	console.log("🔍 ReviewWithDelete - reviewUserId type:", typeof reviewUserId);
	
	// Comparación simple ya que userId ahora está limpio
	const canDelete = userId && reviewUserId && userId === reviewUserId;
	
	console.log("🔍 ReviewWithDelete - canDelete:", canDelete);
	console.log("🔍 ReviewWithDelete - Comparación:", userId, "===", reviewUserId);
	
	return (
		<View style={styles.reviewCard}>
			<View style={styles.reviewContent}>
				<View style={styles.reviewHeader}>
					<Text style={styles.reviewTitle}>{title}</Text>
					<Rating 
						imageSize={16} 
						startingValue={rating} 
						readonly 
						style={styles.rating}
					/>
				</View>
				<Text style={styles.reviewText}>{reviewText}</Text>
				<Text style={styles.reviewDate}>
					{createReview.getDate()}/{createReview.getMonth() + 1}/
					{createReview.getFullYear()} - {createReview.getHours()}:
					{createReview.getMinutes() < 10 ? "0" : ""}
					{createReview.getMinutes()}
				</Text>
			</View>
			
			{/* Botón para eliminar solo si el usuario es el creador */}
			{canDelete && (
				<TouchableOpacity
					style={styles.deleteButton}
					onPress={() => {
						console.log("🗑️ Botón eliminar presionado para review:", id);
						console.log("🗑️ Rating del review:", rating);
						console.log("🗑️ Llamando a onDelete con:", id, rating);
						onDelete(id, rating);
					}}
					activeOpacity={0.7}
				>
					<Icon
						name="delete"
						type="material-community"
						color="#f50"
						size={20}
					/>
				</TouchableOpacity>
			)}
		</View>
	);
}

export default function DetalleEstacionamiento() {
  const route = useRoute();
  const navigation = useNavigation();
  const { id, origen } = route.params;
  const [estacionamiento, setEstacionamiento] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [userId, setUserId] = useState(null);
  const toastRef = React.useRef();

  // Log cuando cambie el userId
  useEffect(() => {
    console.log("🔄 userId cambió a:", userId);
  }, [userId]);

  // Configurar el header para que la flecha de regreso vaya al origen correcto
  useFocusEffect(
    React.useCallback(() => {
      navigation.setOptions({
        headerLeft: () => (
          <TouchableOpacity
            style={{ marginLeft: 16 }}
            onPress={() => {
              // Determinar a dónde regresar basado en el origen
              if (origen === 'estacionamientos') {
                navigation.navigate('estacionamiento');
              } else {
                // Por defecto, regresar a Busquedas
                navigation.navigate('Busquedas');
              }
            }}
          >
            <Icon
              name="arrow-left"
              type="material-community"
              color="#1976d2"
              size={24}
            />
          </TouchableOpacity>
        ),
      });
    }, [navigation, origen])
  );

  useEffect(() => {
    if (!id) return;

    console.log("🔍 DetalleEstacionamiento - ID recibido:", id);

    // Listener en tiempo real para el estacionamiento
    const unsubscribe = firebase.firestore()
      .collection("estacionamientos")
      .doc(id)
      .onSnapshot((doc) => {
        if (doc.exists) {
          const data = doc.data();
          setEstacionamiento({ id: doc.id, ...data });
          setLoading(false);
          console.log("🔄 Estacionamiento actualizado en tiempo real:", data);
        } else {
          console.log("⚠️ Estacionamiento no encontrado");
          setLoading(false);
        }
      }, (error) => {
        console.error("❌ Error en listener del estacionamiento:", error);
        setLoading(false);
      });

    return () => unsubscribe();
  }, [id]);

  // Obtener reviews del estacionamiento
  useEffect(() => {
    if (!id) return;

    console.log("🔄 Obteniendo reviews para estacionamiento:", id);

    const unsubscribe = db.collection("reviews")
      .where("idEstacionamiento", "==", id)
      .onSnapshot((snapshot) => {
        console.log("🔄 Reviews obtenidos:", snapshot.docs.length);
        const resultReview = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          data.id = doc.id;
          console.log("📝 Review data completa:", data);
          console.log("📝 Review userId:", data.userId, "tipo:", typeof data.userId);
          resultReview.push(data);
        });
        
        // Ordenar por fecha de creación (más recientes primero)
        resultReview.sort((a, b) => {
          const dateA = a.createAt?.seconds ? new Date(a.createAt.seconds * 1000) : new Date(0);
          const dateB = b.createAt?.seconds ? new Date(b.createAt.seconds * 1000) : new Date(0);
          return dateB - dateA;
        });
        
        console.log("✅ Reviews procesados:", resultReview.length);
        setReviews(resultReview);
      }, (error) => {
        console.error("❌ Error en listener de reviews:", error);
      });

    return () => unsubscribe();
  }, [id]);

  // Obtener usuario logueado
  useEffect(() => {
    const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
      console.log("👤 Usuario completo de Firebase:", user);
      if (user && user.uid) {
        console.log("👤 user.uid original:", user.uid);
        console.log("👤 user.uid tipo:", typeof user.uid);
        console.log("👤 user.uid longitud:", user.uid.length);
        
        // Limpiar el userId para asegurar que solo contenga el ID real
        // Extraer solo la parte después del último ':' si existe
        let cleanUserId = user.uid.trim();
        if (cleanUserId.includes(':')) {
          cleanUserId = cleanUserId.split(':').pop().trim();
        }
        
        console.log("👤 Usuario logueado (limpio):", cleanUserId);
        console.log("👤 Usuario logueado (limpio) longitud:", cleanUserId.length);
        setUserId(cleanUserId);
      } else {
        console.log("👤 Usuario logueado: null");
        setUserId(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Función para eliminar review
  const eliminarReview = async (reviewId, rating) => {
    console.log("🗑️ Iniciando eliminación de review:", reviewId, "rating:", rating);
    console.log("🗑️ Usuario actual:", userId);
    
    Alert.alert(
      "Eliminar comentario",
      "¿Estás seguro de que quieres eliminar este comentario?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            console.log("🗑️ Función onPress iniciada");
            try {
              console.log("🗑️ Confirmada eliminación, procediendo...");
              console.log("🗑️ Intentando eliminar review:", reviewId);
              
              // Primero eliminar el review
              console.log("🗑️ Llamando a delete()...");
              const deleteResult = await db.collection("reviews").doc(reviewId).delete();
              console.log("✅ Review eliminado de Firestore, resultado:", deleteResult);
              
              console.log("🗑️ Mostrando toast de confirmación...");
              toastRef.current.show("Comentario eliminado", 2000);
              console.log("🗑️ Toast mostrado, continuando con actualización de rating...");
              
              // Actualizar rating del estacionamiento
              const estacionamientoRef = db.collection("estacionamientos").doc(id);
              
              try {
                await db.runTransaction(async (transaction) => {
                  const doc = await transaction.get(estacionamientoRef);
                  if (!doc.exists) {
                    console.log("⚠️ Estacionamiento no encontrado para actualizar rating");
                    return;
                  }
                  
                  const data = doc.data();
                  console.log("📊 Datos actuales del estacionamiento:", data);
                  
                  const votos = Math.max((data.votos || 1) - 1, 0);
                  const ratingTotal = Math.max((data.ratingTotal || rating) - rating, 0);
                  const ratingPromedio = votos > 0 ? ratingTotal / votos : 0;
                  
                  console.log("📊 Nuevos valores - votos:", votos, "ratingTotal:", ratingTotal, "ratingPromedio:", ratingPromedio);
                  
                  transaction.update(estacionamientoRef, {
                    votos,
                    ratingTotal,
                    rating: ratingPromedio,
                  });
                });
                
                console.log("✅ Rating del estacionamiento actualizado");
              } catch (transactionError) {
                console.error("❌ Error en transacción:", transactionError);
                // Continuar aunque falle la actualización del rating
              }
              
              console.log("✅ Función de eliminación completada exitosamente");
            } catch (error) {
              console.error("❌ Error al eliminar:", error);
              toastRef.current.show("Error al eliminar el comentario", 3000);
            }
          }
        }
      ]
    );
  };

  if (loading || !estacionamiento) return <Text style={styles.loadingText}>Cargando información del estacionamiento, por favor espera...</Text>;

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: estacionamiento.imagenes && estacionamiento.imagenes.length > 0 ? estacionamiento.imagenes[0] : undefined }}
        style={styles.imagen}
        resizeMode="cover"
      />
      <View style={styles.info}>
        <Text style={styles.nombre}>{estacionamiento.nombre}</Text>
        <Text style={styles.descripcion}>{estacionamiento.descripcion}</Text>
        <Text style={styles.direccion}>{estacionamiento.direccion}</Text>
        
        {/* Rating con estrellas que se actualiza en tiempo real */}
        <View style={styles.ratingContainer}>
          <Rating 
            imageSize={24} 
            startingValue={estacionamiento.rating || 0} 
            readonly 
            ratingCount={5}
            style={styles.rating}
          />
        </View>
        
        <Text style={styles.slogan}>¡Tu auto merece el mejor lugar! Revisa opiniones y consulta disponibilidad.</Text>
      </View>
      
      {/* Botón para agregar opinión */}
      <View style={styles.addReviewContainer}>
        <Button
          title="Escribe una opinión"
          buttonStyle={styles.btnAddReview}
          titleStyle={styles.btnTitleAddReview}
          icon={{
            type: "material-community",
            name: "square-edit-outline",
            color: "#fff",
          }}
          onPress={() =>
            navigation.navigate("add-review-estacionamiento", {
              id: id,
            })
          }
        />
      </View>
      
      {/* Botón de disponibilidad */}
      <View style={styles.disponibilidadContainer}>
        <Text style={styles.disponibilidadText}>🚗 ¡Encuentra tu espacio ideal!</Text>
        <Button
          title="Disponibilidad"
          buttonStyle={styles.btnDisponibilidad}
          onPress={() => navigation.navigate('disponibilidad')}
        />
      </View>
      
      {/* Información de debug eliminada */}
      
      {/* Lista de Reviews con botón de eliminar */}
      <View style={styles.reviewsContainer}>
        <Text style={styles.reviewsTitle}>Comentarios ({reviews.length})</Text>
        {console.log("🔍 Renderizando reviews - userId:", userId, "reviews:", reviews.length)}
        {console.log("🔍 userId en render:", userId, "tipo:", typeof userId)}
        {reviews.length > 0 ? (
          reviews.map((review, index) => {
            console.log(`🔍 Review ${index + 1} - userId pasado:`, userId);
            
            return (
              <ReviewWithDelete
                key={review.id || index}
                review={review}
                onDelete={eliminarReview}
                userId={userId}
              />
            );
          })
        ) : (
          <View style={styles.noReviewsContainer}>
            <Text style={styles.noReviewsText}>No hay comentarios aún para este estacionamiento</Text>
            <Text style={styles.noReviewsSubtext}>¡Sé el primero en compartir tu experiencia!</Text>
          </View>
        )}
      </View>
      
      {/* Toast para notificaciones */}
      <Toast ref={toastRef} position="center" opacity={0.9} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  slogan: {
    color: '#1976d2',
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
  ratingContainer: {
    alignItems: 'center',
    marginVertical: 16,
    paddingVertical: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  addReviewContainer: {
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  disponibilidadContainer: {
    marginHorizontal: 16,
    marginTop: 15,
    marginBottom: 10,
    alignItems: 'center',
  },
  disponibilidadText: {
    marginBottom: 8,
    fontWeight: 'bold',
    color: '#0074D9',
    fontSize: 16,
    fontFamily: 'Roboto',
    textAlign: 'center',
  },
  btnAddReview: {
    backgroundColor: '#1976d2',
    borderRadius: 8,
    paddingVertical: 12,
  },
  btnTitleAddReview: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    fontFamily: 'Roboto',
  },
  reservaContainer: {
    marginTop: 32,
    marginBottom: 24,
    alignItems: 'center',
  },
  reservaText: {
    marginBottom: 8,
    fontWeight: 'bold',
    color: '#0074D9',
    fontSize: 16,
    fontFamily: 'Roboto',
    textAlign: 'center',
  },
  btnDisponibilidad: {
    backgroundColor: '#1976d2',
    borderRadius: 20,
    paddingHorizontal: 30,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  imagen: {
    width: "100%",
    height: 200,
  },
  info: {
    padding: 16,
  },
  nombre: {
    fontWeight: "bold",
    fontSize: 20,
    marginBottom: 8,
  },
  descripcion: {
    color: "#666",
    marginBottom: 8,
  },
  direccion: {
    color: "#888",
    marginBottom: 8,
  },
  rating: {
    marginTop: 4,
  },
  reviewCard: {
    backgroundColor: '#fff',
    marginVertical: 8,
    padding: 20,
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  reviewContent: {
    flex: 1,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    flex: 1,
    marginRight: 12,
    fontFamily: 'Roboto',
  },
  rating: {
    marginLeft: 8,
  },
  reviewText: {
    fontSize: 16,
    color: '#7f8c8d',
    lineHeight: 24,
    marginBottom: 16,
    fontFamily: 'Roboto',
  },
  reviewDate: {
    fontSize: 14,
    color: '#bdc3c7',
    fontStyle: 'italic',
    fontFamily: 'Roboto',
  },
  deleteButton: {
    backgroundColor: '#fff5f5',
    padding: 12,
    marginLeft: 12,
    borderRadius: 24,
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: '#f50',
    elevation: 2,
    shadowColor: '#ff6b6b',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  reviewsContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
  },
  reviewsTitle: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 10,
    color: '#333',
  },
  noReviewsContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  noReviewsText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  noReviewsSubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  debugContainer: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 10,
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  debugText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 2,
  },
  reviewDebugContainer: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
  },
});
