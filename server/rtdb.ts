import firebase from "firebase/compat/app";
import "firebase/compat/database";
import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
  doc,
  getDoc,
} from "firebase/firestore";
import * as dotenv from "dotenv";
dotenv.config();

const app = firebase.initializeApp({
  apiKey: process.env.FIREBASE_API_KEY,
  databaseURL: process.env.FIREBASE_DATABASE_URL,
  projectId: process.env.FIREBASE_PROJECT_ID,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
});

const rtdbCl = firebase.database();
const dbFirestore = getFirestore(app);
export { rtdbCl, dbFirestore };
