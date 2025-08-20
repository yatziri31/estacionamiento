import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Input, Button, Rating } from "react-native-elements";
import { firebaseApp } from "../../utils/firebase";
import firebase from "firebase/compat/app";
import "firebase/compat/firestore";

const db = firebase.firestore(firebaseApp);

export default function AddReview({ route, navigation }) {
	const { id } = route.params; // id del estacionamiento
	const [title, setTitle] = useState("");
	const [review, setReview] = useState("");
	const [rating, setRating] = useState(3);
	const [loading, setLoading] = useState(false);

	const handleSubmit = async () => {
		if (!title || !review) {
			alert("Todos los campos son obligatorios");
			return;
		}
		setLoading(true);
		try {
			await db.collection("reviews").add({
				title,
				review,
				rating,
				idEstacionamiento: id,
				createAt: firebase.firestore.FieldValue.serverTimestamp(),
				userId: firebase.auth().currentUser ? firebase.auth().currentUser.uid : null,
			});

			// Actualizar rating, ratingTotal y votos del estacionamiento
			const estacionamientoRef = db.collection("estacionamientos").doc(id);
			await db.runTransaction(async (transaction) => {
				const doc = await transaction.get(estacionamientoRef);
				if (!doc.exists) return;
				const data = doc.data();
				const votos = (data.votos || 0) + 1;
				const ratingTotal = (data.ratingTotal || 0) + rating;
				const ratingPromedio = ratingTotal / votos;
				transaction.update(estacionamientoRef, {
					votos,
					ratingTotal,
					rating: ratingPromedio,
				});
			});

			setLoading(false);
			navigation.goBack();
		} catch (error) {
			setLoading(false);
			alert("Error al enviar la reseña");
		}
	};

		return (
			<View style={styles.container}>
				<Text style={styles.headerTitle}>¡Comparte tu experiencia!</Text>
				<Text style={styles.slogan}>Tu reseña ayuda a otros usuarios a tomar mejores decisiones y mejora la comunidad.</Text>
				<Text style={styles.label}>Calificación:</Text>
				<Rating
					imageSize={30}
					startingValue={rating}
					onFinishRating={setRating}
					style={{ marginBottom: 20 }}
				/>
				<Input
					placeholder="Título de tu reseña"
					value={title}
					onChangeText={setTitle}
				/>
				<Input
					placeholder="Escribe tu opinión"
					value={review}
					onChangeText={setReview}
					multiline
				/>
				<Button
					title="Enviar reseña"
					loading={loading}
					onPress={handleSubmit}
					buttonStyle={styles.btn}
				/>
			</View>
		);
}

const styles = StyleSheet.create({
	headerTitle: {
		color: '#1976d2',
		fontSize: 22,
		fontWeight: 'bold',
		fontFamily: 'Roboto',
		textAlign: 'center',
		marginBottom: 4,
		marginTop: 8,
	},
	slogan: {
		color: '#0074D9',
		fontSize: 15,
		fontFamily: 'Roboto',
		marginTop: 2,
		marginBottom: 10,
		textAlign: 'center',
		fontStyle: 'italic',
	},
	container: {
		flex: 1,
		padding: 20,
		backgroundColor: "#fff",
	},
	label: {
		fontWeight: "bold",
		marginBottom: 10,
		fontSize: 16,
	},
	btn: {
		backgroundColor: "#0A6ED3",
		marginTop: 20,
	},
});
