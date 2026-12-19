package config

import (
	"context"
	"log"
	"os"

	"cloud.google.com/go/firestore"
	firebase "firebase.google.com/go/v4"
	"google.golang.org/api/option"
)

var firestoreClient *firestore.Client
var firebaseApp *firebase.App

func InitFirebase() {
	ctx := context.Background()

	// FIREBASE_CONFIG_PATH points to a service account key kept outside the repository.
	sa := option.WithCredentialsFile(os.Getenv("FIREBASE_CONFIG_PATH"))

	config := &firebase.Config{
		ProjectID: os.Getenv("FIREBASE_PROJECT_ID"),
	}

	app, err := firebase.NewApp(ctx, config, sa)
	if err != nil {
		log.Fatalf("error initializing firebase app: %v\n", err)
	}
	firebaseApp = app

	firestoreClient, err = app.Firestore(ctx)
	if err != nil {
		log.Fatalf("error initializing firestore client: %v\n", err)
	}
	log.Println("Firebase Firestore initialized successfully!")
}

func GetFirestoreClient() *firestore.Client {
	return firestoreClient
}

func GetFirebaseApp() *firebase.App {
	return firebaseApp
}
