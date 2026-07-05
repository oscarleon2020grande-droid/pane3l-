import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
    getDoc,
    onSnapshot,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js";

const firebaseConfig = {
    apiKey: "AIzaSyD1cSzHRjnqX0eq9qpepxmSo6jyXDz05m8",
    authDomain: "mascots-d4f93.firebaseapp.com",
    projectId: "mascots-d4f93",

    // 🔥 FIX CRÍTICO
    storageBucket: "mascots-d4f93.appspot.com",

    messagingSenderId: "479860436282",
    appId: "1:479860436282:web:336a41e01cbb31dd13f403",
    measurementId: "G-YB3P474YSG"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);
const storage = getStorage(app);

export {
    db,
    storage,

    collection,
    addDoc,
    getDocs,
    getDoc,
    updateDoc,
    deleteDoc,
    doc,

    onSnapshot,
    query,
    orderBy,

    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
};