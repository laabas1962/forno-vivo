// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD5RW7tHw9krcx9MnY1g556TDpWo3HmOzc",
  authDomain: "pizza-75056.firebaseapp.com",
  projectId: "pizza-75056",
  storageBucket: "pizza-75056.firebasestorage.app",
  messagingSenderId: "281872723652",
  appId: "1:281872723652:web:b20e11173ae2761cc4e391",
  measurementId: "G-407WNL7V5J"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const analytics = getAnalytics(app);