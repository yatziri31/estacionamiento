import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Icon } from "react-native-elements";
import { useNavigation } from "@react-navigation/native";
import { firebaseApp } from "../utils/firebase";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";

const db = firebase.firestore(firebaseApp);

export default function TopEstacionamientos() {
	const navigation = useNavigation();
	const [topEstacionamientos, setTopEstacionamientos] = useState([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const unsubscribe = firebase
			.firestore()
			.collection("estacionamientos")
			.where("rating", ">=", 4)
			.orderBy("rating", "desc")
			.limit(5)
			.onSnapshot(async (snapshot) => {
				console.log("🔄 Top Estacionamientos - Encontrados:", snapshot.docs.length);
				const estacionamientos = [];
				let rank = 1;
				for (const doc of snapshot.docs) {
					const data = doc.data();
					console.log(`📊 Estacionamiento ${rank}:`, data.nombre, "Rating:", data.rating);
					
					// Obtener comentarios de la colección "reviews"
					try {
						const reviewsSnap = await firebase
							.firestore()
							.collection("reviews")
							.where("idEstacionamiento", "==", doc.id)
							.get();
						
						const reviews = reviewsSnap.docs.map((r) => ({
							...r.data(),
							id: r.id
						}));
						
						console.log(`💬 Estacionamiento ${rank} - Reviews encontrados:`, reviews.length);
						if (reviews.length > 0) {
							console.log(`💬 Primer review:`, reviews[0]);
						}
						
						estacionamientos.push({
							id: doc.id,
							...data,
							reviews: reviews,
							rank: rank
						});
					} catch (error) {
						console.error(`❌ Error obteniendo reviews para ${data.nombre}:`, error);
						estacionamientos.push({
							id: doc.id,
							...data,
							reviews: [],
							rank: rank
						});
					}
					rank++;
				}
				console.log("✅ Top Estacionamientos cargados:", estacionamientos.length);
				setTopEstacionamientos(estacionamientos);
				setLoading(false);
			});
		return () => unsubscribe();
	}, []);

	const renderItem = ({ item, index }) => (
		<TouchableOpacity 
			style={styles.card}
			onPress={() => navigation.navigate('Reviews', { id: item.id, nombre: item.nombre })}
			activeOpacity={0.7}
		>
			{/* Badge de ranking */}
			<View style={styles.rankBadge}>
				<Text style={styles.rankText}>#{item.rank}</Text>
			</View>
			
			{/* Imagen del estacionamiento */}
			<View style={styles.imageContainer}>
				{item.imagenes && item.imagenes.length > 0 ? (
					<Image
						source={{ uri: item.imagenes[0] }}
						style={styles.imagen}
						resizeMode="cover"
					/>
				) : (
					<View style={styles.noImagePlaceholder}>
						<Text style={styles.noImageText}>Sin imagen</Text>
					</View>
				)}
			</View>
			
			{/* Información del estacionamiento */}
			<View style={styles.info}>
				<Text style={styles.nombre}>{item.nombre}</Text>
				
				{/* Rating con estrellas */}
				<View style={styles.ratingContainer}>
					<View style={styles.starsContainer}>
						{[1, 2, 3, 4, 5].map((star) => (
							<Icon
								key={star}
								name="star"
								type="material-community"
								size={16}
								color={star <= (item.rating || 0) ? "#FFD700" : "#E0E0E0"}
							/>
						))}
					</View>
					<Text style={styles.votesText}>({item.reviews ? item.reviews.length : 0} votos)</Text>
				</View>
				
				{/* Ubicación */}
				<Text style={styles.location}>{item.direccion || "Ubicación no disponible"}</Text>
				
				{/* Indicador de comentarios */}
				<View style={styles.commentsIndicator}>
					<Icon 
						name="comment-multiple" 
						type="material-community" 
						size={16} 
						color="#1976d2" 
					/>
					<Text style={styles.commentsIndicatorText}>
						{item.reviews && item.reviews.length > 0 
							? `${item.reviews.length} comentarios` 
							: "Sin comentarios aún"
						}
					</Text>
				</View>
			</View>
		</TouchableOpacity>
	);

	return (
		<View style={styles.container}>
			{/* Header con título */}
			<View style={styles.header}>
				<Text style={styles.headerTitle}>Top 5 Estacionamientos</Text>
				<Text style={styles.headerSubtitle}>
					Los mejores estacionamientos según las calificaciones
				</Text>
				<Text style={styles.headerInfo}>
					💡 Toca cualquier estacionamiento para ver sus comentarios
				</Text>
			</View>
			
			{/* Lista de estacionamientos */}
			<FlatList
				data={topEstacionamientos}
				keyExtractor={(item) => item.id}
				renderItem={renderItem}
				ListEmptyComponent={
					loading ? (
						<Text style={styles.emptyText}>Cargando información...</Text>
					) : (
						<Text style={styles.emptyText}>No hay estacionamientos destacados por ahora.</Text>
					)
				}
				contentContainerStyle={{ paddingBottom: 80 }}
			/>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#e3f2fd",
	},
	header: {
		backgroundColor: '#1976d2',
		paddingTop: 20,
		paddingBottom: 20,
		alignItems: 'center',
		borderBottomWidth: 1,
		borderBottomColor: '#1565c0',
	},
	headerTitle: {
		fontSize: 24,
		fontWeight: 'bold',
		color: '#ffffff',
		marginBottom: 8,
		fontFamily: 'Roboto',
	},
	headerSubtitle: {
		fontSize: 16,
		color: '#e3f2fd',
		textAlign: 'center',
		fontFamily: 'Roboto',
	},
	headerInfo: {
		fontSize: 14,
		color: '#e3f2fd',
		marginTop: 10,
		textAlign: 'center',
		fontFamily: 'Roboto',
	},
	card: {
		backgroundColor: "#f0f6ff",
		borderRadius: 12,
		marginHorizontal: 16,
		marginVertical: 8,
		padding: 16,
		elevation: 3,
		shadowColor: '#1976d2',
		shadowOpacity: 0.1,
		shadowRadius: 4,
		shadowOffset: { width: 0, height: 2 },
		position: 'relative',
	},
	rankBadge: {
		position: 'absolute',
		top: 12,
		left: 12,
		backgroundColor: '#1976d2',
		borderRadius: 20,
		width: 32,
		height: 32,
		justifyContent: 'center',
		alignItems: 'center',
		zIndex: 1,
	},
	rankText: {
		color: '#fff',
		fontSize: 14,
		fontWeight: 'bold',
		fontFamily: 'Roboto',
	},
	imageContainer: {
		marginBottom: 12,
		alignItems: 'center',
	},
	imagen: {
		width: 120,
		height: 80,
		borderRadius: 8,
	},
	noImagePlaceholder: {
		width: 120,
		height: 80,
		borderRadius: 8,
		backgroundColor: '#e0e0e0',
		justifyContent: 'center',
		alignItems: 'center',
	},
	noImageText: {
		color: '#666',
		fontSize: 12,
		fontFamily: 'Roboto',
	},
	info: {
		alignItems: 'center',
	},
	nombre: {
		fontWeight: "bold",
		fontSize: 18,
		color: '#1976d2',
		marginBottom: 8,
		fontFamily: 'Roboto',
		textAlign: 'center',
	},
	ratingContainer: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: 8,
	},
	starsContainer: {
		flexDirection: 'row',
		marginRight: 8,
	},
	votesText: {
		color: '#1976d2',
		fontSize: 14,
		fontFamily: 'Roboto',
	},
	commentsIndicator: {
		flexDirection: 'row',
		alignItems: 'center',
		marginTop: 8,
		marginBottom: 8,
		backgroundColor: '#e3f2fd',
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: '#1976d2',
	},
	commentsIndicatorText: {
		fontSize: 13,
		color: '#1565c0',
		marginLeft: 6,
		fontFamily: 'Roboto',
		fontWeight: '500',
	},
	location: {
		color: '#1976d2',
		fontSize: 14,
		marginTop: 8,
		marginBottom: 8,
		fontFamily: 'Roboto',
	},
	emptyText: {
		color: '#1976d2',
		fontSize: 18,
		fontWeight: 'bold',
		textAlign: 'center',
		marginTop: 40,
		fontFamily: 'Roboto',
	},
});