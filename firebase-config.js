// TODO: Replace with your Firebase Project Configuration
// 1. Go to console.firebase.google.com
// 2. Create a new project
// 3. Add a Web App
// 4. Copy the firebaseConfig object below

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
if (typeof firebase !== 'undefined') {
    firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();
    const db = firebase.firestore();

    // Check if config appears to be the default placeholder
    if (firebaseConfig.apiKey === "YOUR_API_KEY") {
        console.warn("EasyNote: Please update js/firebase-config.js with your actual Firebase configuration.");
        // alert("Welcome to EasyNote! To enable Login and Sync, please update js/firebase-config.js with your Firebase credentials.");
    }
} else {
    console.error("Firebase SDK not loaded");
}
