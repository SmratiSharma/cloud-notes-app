// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCONNUoqzpOvMboS8Fz6mThnWMt6CQlqTo",
  authDomain: "cloud-notes-app-6399a.firebaseapp.com",
  projectId: "cloud-notes-app-6399a",
  storageBucket: "cloud-notes-app-6399a.firebasestorage.app",
  messagingSenderId: "271306491529",
  appId: "1:271306491529:web:0d7a267177e67ad810e858"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);