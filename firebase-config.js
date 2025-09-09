// Firebase Configuration
// Replace these placeholder values with your actual Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyBVqSeNZUoFyVjJU8P3wfYWTDWSGLaFxQE",
    authDomain: "textup-78d62.firebaseapp.com",
    databaseURL: "https://textup-78d62-default-rtdb.firebaseio.com/",
    projectId: "textup-78d62",
    storageBucket: "textup-78d62.firebasestorage.app",
    messagingSenderId: "887611371497",
    appId: "1:887611371497:web:a9aa46c2de5841d428e578"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = firebase.auth();
const database = firebase.database();

// Configure auth settings
auth.settings.appVerificationDisabledForTesting = false; // Set to true for testing only

// Export for use in other files
window.firebaseAuth = auth;
window.firebaseDatabase = database;

/*
HOW TO SET UP FIREBASE:

1. Go to https://firebase.google.com/
2. Click "Get started" and sign in with your Google account
3. Click "Create a project" or "Add project"
4. Enter project name (e.g., "textup-chat")
5. Enable Google Analytics (optional)
6. Wait for project to be created

ENABLE AUTHENTICATION:
1. In your Firebase project console, go to "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Phone" authentication
5. Add your domain to authorized domains if needed

ENABLE REALTIME DATABASE:
1. Go to "Realtime Database" in the sidebar
2. Click "Create Database"
3. Choose "Start in test mode" for development
4. Select your preferred location

GET CONFIG VALUES:
1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Web" icon (</>)
4. Register your app with name "TextUp"
5. Copy the firebaseConfig object values
6. Replace the placeholder values above

DATABASE RULES (for development):
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "$uid === auth.uid",
        ".write": "$uid === auth.uid"
      }
    },
    "chats": {
      "$chatId": {
        ".read": "auth != null && (data.child('participants').child(auth.uid).exists() || newData.child('participants').child(auth.uid).exists())",
        ".write": "auth != null && (data.child('participants').child(auth.uid).exists() || newData.child('participants').child(auth.uid).exists())"
      }
    },
    "messages": {
      "$chatId": {
        ".read": "auth != null && root.child('chats').child($chatId).child('participants').child(auth.uid).exists()",
        ".write": "auth != null && root.child('chats').child($chatId).child('participants').child(auth.uid).exists()"
      }
    }
  }
}
*/