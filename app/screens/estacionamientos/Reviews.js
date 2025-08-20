import React, { useState, useEffect } from "react";
import { StyleSheet, Text, View, Alert, TouchableOpacity } from "react-native";
import { Rating, Icon, Button } from "react-native-elements";
import Toast from "react-native-easy-toast";
import { map } from "lodash";
import { firebaseApp } from "../../utils/firebase";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";

const db = firebase.firestore(firebaseApp);

function Review({ review, onDelete, userId, showDeleteButton = false }) {
	const { id, title, review: reviewText, rating, createAt, userId: reviewUserId } = review;
	const createReview = createAt && createAt.seconds ? new Date(createAt.seconds * 1000) : new Date();
	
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
			
			{/* Botón para eliminar solo si el usuario es el creador Y showDeleteButton es true */}
			{showDeleteButton && userId === reviewUserId && (
				<TouchableOpacity
					style={styles.deleteButton}
					onPress={() => {
						console.log("🗑️ Botón eliminar presionado para review:", id);
						console.log("🗑️ Rating del review:", rating);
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

export default function Reviews(propiedades) {
	const { navigation, route, id: idProp } = propiedades;
	const { id: idRoute, nombre } = route?.params || {};
	
	// Usar id de props si está disponible, sino de route.params
	const id = idProp || idRoute;
	
	const [userLogged, setUserLogged] = useState(false);
	const [reviews, setReviews] = useState([]);
	const [userId, setUserId] = useState(null);
	const toastRef = React.useRef();

	// Log para debug
	useEffect(() => {
		console.log("🔍 Reviews - ID recibido:", id);
		console.log("🔍 Reviews - ID de props:", idProp);
		console.log("🔍 Reviews - ID de route:", idRoute);
		console.log("🔍 Reviews - Route completo:", route);
	}, [id, idProp, idRoute, route]);

	// Si no hay ID, mostrar mensaje de error
	if (!id) {
		console.error("❌ Reviews - No se recibió ID del estacionamiento");
		return (
			<View style={styles.errorContainer}>
				<Text style={styles.errorText}>Error: No se pudo identificar el estacionamiento</Text>
			</View>
		);
	}

	useEffect(() => {
		const unsubscribe = firebase.auth().onAuthStateChanged((user) => {
			setUserLogged(!!user);
			setUserId(user ? user.uid : null);
		});
		return () => unsubscribe();
	}, []);

	// Escuchar cambios en tiempo real
	useEffect(() => {
		if (!id) return;

		const unsubscribe = db.collection("reviews")
			.where("idEstacionamiento", "==", id)
			.onSnapshot((snapshot) => {
				const resultReview = [];
				snapshot.forEach((doc) => {
					const data = doc.data();
					data.id = doc.id;
					resultReview.push(data);
				});
				
				// Ordenar por fecha de creación (más recientes primero)
				resultReview.sort((a, b) => {
					const dateA = a.createAt?.seconds ? new Date(a.createAt.seconds * 1000) : new Date(0);
					const dateB = b.createAt?.seconds ? new Date(b.createAt.seconds * 1000) : new Date(0);
					return dateB - dateA;
				});
				
				setReviews(resultReview);
			}, (error) => {
				console.error("❌ Error en listener en tiempo real:", error);
				// Si falla, intentar obtener reviews una sola vez
				fetchReviewsOnce();
			});

		return () => unsubscribe();
	}, [id]);

	// Función de respaldo
	const fetchReviewsOnce = async () => {
		if (!id) return;
		
		try {
			const response = await db.collection("reviews")
				.where("idEstacionamiento", "==", id)
				.get();
			
			const resultReview = [];
			response.forEach((doc) => {
				const data = doc.data();
				data.id = doc.id;
				resultReview.push(data);
			});
			
			// Ordenar por fecha
			resultReview.sort((a, b) => {
				const dateA = a.createAt?.seconds ? new Date(a.createAt.seconds * 1000) : new Date(0);
				const dateB = b.createAt?.seconds ? new Date(b.createAt.seconds * 1000) : new Date(0);
				return dateB - dateA;
			});
			
			setReviews(resultReview);
		} catch (error) {
			console.error("❌ Error al obtener reviews como respaldo:", error);
		}
	};

	// Función simplificada para eliminar
	const eliminar = async (reviewId, rating) => {
		console.log("🗑️ Función eliminar llamada con reviewId:", reviewId, "rating:", rating);
		console.log("🗑️ Tipo de reviewId:", typeof reviewId);
		console.log("🗑️ ID del estacionamiento:", id);
		console.log("🗑️ Usuario actual:", userId);
		
		Alert.alert(
			"Eliminar comentario",
			"¿Estás seguro de que quieres eliminar este comentario?",
			[
				{
					text: "Cancelar",
					style: "cancel"
				},
				{
					text: "Eliminar",
					style: "destructive",
					onPress: async () => {
						try {
							console.log("🗑️ Confirmado eliminar review:", reviewId);
							console.log("🗑️ Iniciando eliminación...");
							
							// Verificar que tenemos el ID del review
							if (!reviewId) {
								console.error("❌ Error: No hay ID del review");
								toastRef.current.show("Error: ID del comentario no válido", 3000);
								return;
							}
							
							console.log("🗑️ Eliminando review de Firestore...");
							
							// Eliminar el review
							const reviewRef = db.collection("reviews").doc(reviewId);
							console.log("🗑️ Referencia del review:", reviewRef);
							
							await reviewRef.delete();
							console.log("✅ Review eliminado exitosamente");
							
							toastRef.current.show("Comentario eliminado", 2000);
							
							// Actualizar rating del estacionamiento
							actualizarRatingEstacionamiento(rating);
							
						} catch (error) {
							console.error("❌ Error al eliminar:", error);
							console.error("❌ Detalles del error:", {
								message: error.message,
								code: error.code,
								stack: error.stack
							});
							toastRef.current.show("Error al eliminar el comentario: " + error.message, 3000);
						}
					}
				}
			]
		);
	};

	// Función para actualizar rating
	const actualizarRatingEstacionamiento = async (ratingEliminado) => {
		try {
			console.log("🔄 Actualizando rating del estacionamiento...");
			const estacionamientoRef = db.collection("estacionamientos").doc(id);
			
			await db.runTransaction(async (transaction) => {
				const doc = await transaction.get(estacionamientoRef);
				if (!doc.exists) return;
				
				const data = doc.data();
				const votos = Math.max((data.votos || 1) - 1, 0);
				const ratingTotal = Math.max((data.ratingTotal || ratingEliminado) - ratingEliminado, 0);
				const ratingPromedio = votos > 0 ? ratingTotal / votos : 0;
				
				transaction.update(estacionamientoRef, {
					votos,
					ratingTotal,
					rating: ratingPromedio,
				});
			});
			
			console.log("✅ Rating del estacionamiento actualizado");
		} catch (error) {
			console.error("❌ Error al actualizar rating:", error);
		}
	};

	return (
		<View style={styles.container}>
			<Toast ref={toastRef} position="center" opacity={0.9} />
			
			{/* Información básica */}
			<View style={styles.debugContainer}>
				<Text style={styles.debugText}>Estacionamiento: {nombre || "Sin nombre"}</Text>
				<Text style={styles.debugText}>Comentarios encontrados: {reviews.length}</Text>
			</View>
			
			{reviews.length > 0 ? (
				<View style={styles.reviewsList}>
					{map(reviews, (review, index) => (
						<Review 
							key={review.id || index} 
							review={review} 
							onDelete={eliminar} 
							userId={userId} 
							showDeleteButton={false} // NO mostrar botón de eliminar en esta pantalla
						/>
					))}
				</View>
			) : (
				<View style={styles.emptyContainer}>
					<Icon 
						name="comment-outline" 
						type="material-community" 
						size={80} 
						color="#ccc" 
					/>
					<Text style={styles.emptyText}>
						No hay comentarios aún para este estacionamiento
					</Text>
					<Text style={styles.emptySubtext}>
						¡Sé el primero en compartir tu experiencia!
					</Text>
				</View>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: '#f8f9fa',
		paddingBottom: 16,
	},
	reviewsList: {
		paddingHorizontal: 16,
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
		justifyContent: 'center',
		alignItems: 'center',
		borderWidth: 2,
		borderColor: '#ff6b6b',
		elevation: 2,
		shadowColor: '#ff6b6b',
		shadowOpacity: 0.2,
		shadowRadius: 4,
		shadowOffset: { width: 0, height: 2 },
	},
	emptyContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 20,
		marginTop: 40,
	},
	emptyText: {
		color: '#7f8c8d',
		fontSize: 18,
		fontWeight: 'bold',
		textAlign: 'center',
		marginTop: 16,
		marginBottom: 8,
		fontFamily: 'Roboto',
	},
	emptySubtext: {
		color: '#bdc3c7',
		fontSize: 14,
		textAlign: 'center',
		fontFamily: 'Roboto',
	},
	debugContainer: {
		backgroundColor: '#ecf0f1',
		padding: 16,
		margin: 16,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: '#bdc3c7',
	},
	debugText: {
		color: '#666',
		fontSize: 14,
		marginBottom: 6,
	},
	errorContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		padding: 20,
		backgroundColor: '#fff',
		borderRadius: 12,
		borderWidth: 1,
		borderColor: '#ff6b6b',
	},
	errorText: {
		color: '#ff6b6b',
		fontSize: 18,
		fontWeight: 'bold',
		textAlign: 'center',
		fontFamily: 'Roboto',
	},
});