// Firebase web app configuration for SimpLIST Groceries.
// Copy these values from Firebase Console → Project settings → Your apps → Web app.
// Firebase web config values identify the project; they are not secrets.
// Access to data is enforced by the Firestore Security Rules in /firestore.rules.
export const firebaseConfig = {
  apiKey: 'AIzaSyD0WTPBDI62NBxjxCzDtF04Chy3LisZMJQ',
  authDomain: 'simplist-groceries.firebaseapp.com',
  projectId: 'simplist-groceries',
  storageBucket: 'simplist-groceries.firebasestorage.app',
  messagingSenderId: '880628503192',
  appId: '1:880628503192:web:c1bb5dee5fbd235c37f6ed',
};

export const isFirebaseConfigured = !Object.values(firebaseConfig).some(v => v.includes('REPLACE_ME'));
