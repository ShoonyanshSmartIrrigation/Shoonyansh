/**
 * Shoonyansh Firebase Careers Connector (Firestore + Authentication)
 * Loads modular Firebase Web SDK v13.4.0 via Google CDN ES Modules (no build step needed).
 */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAnalytics, isSupported as isAnalyticsSupported } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-analytics.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  addDoc,
  setDoc,
  writeBatch,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCFQtqw4SLBMC2hpnLVV7kVlazjujkECos",
  authDomain: "shoonyansh-website.firebaseapp.com",
  projectId: "shoonyansh-website",
  storageBucket: "shoonyansh-website.firebasestorage.app",
  messagingSenderId: "954119368577",
  appId: "1:954119368577:web:5904b1916904ed69078280",
  measurementId: "G-T0J8SKP887"
};

const COLLECTION_NAME = "careers";

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const careersCollection = collection(db, COLLECTION_NAME);

isAnalyticsSupported()
  .then((supported) => (supported ? getAnalytics(app) : null))
  .catch(() => null);

function toPlainJobPayload(job, orderIndex) {
  const api = window.ShoonyanshCareers;
  const normalized = api ? api.normalizeJob(job, orderIndex) : job;
  return {
    id: normalized.id,
    code: normalized.code,
    title: normalized.title,
    department: normalized.department,
    unit: normalized.unit,
    accent: normalized.accent,
    location: normalized.location,
    type: normalized.type,
    experience: normalized.experience,
    summary: normalized.summary,
    chips: Array.isArray(normalized.chips) ? normalized.chips : [],
    applyEmail: normalized.applyEmail,
    applySubject: normalized.applySubject,
    overview: normalized.overview,
    responsibilities: Array.isArray(normalized.responsibilities) ? normalized.responsibilities : [],
    requirements: Array.isArray(normalized.requirements) ? normalized.requirements : [],
    offers: Array.isArray(normalized.offers) ? normalized.offers : [],
    active: normalized.active !== false,
    order: typeof orderIndex === "number" ? orderIndex : 0,
    updatedAt: Date.now()
  };
}

function docToJobRecord(snapshotDoc, idx) {
  const raw = snapshotDoc.data() || {};
  const api = window.ShoonyanshCareers;
  const normalized = api ? api.normalizeJob(raw, idx) : raw;
  normalized._docId = snapshotDoc.id;
  normalized.order = typeof raw.order === "number" ? raw.order : idx;
  return normalized;
}

async function fetchCareers() {
  const q = query(careersCollection, orderBy("order", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((item, idx) => docToJobRecord(item, idx));
}

async function createCareer(job, orderIndex) {
  const payload = toPlainJobPayload(job, orderIndex);
  const docRef = await addDoc(careersCollection, payload);
  return Object.assign({}, job, payload, { _docId: docRef.id });
}

async function updateCareer(docId, job, orderIndex) {
  const payload = toPlainJobPayload(job, orderIndex);
  await setDoc(doc(db, COLLECTION_NAME, docId), payload);
  return Object.assign({}, job, payload, { _docId: docId });
}

async function deleteCareerAndSync(deletedDocId, remainingJobs) {
  const batch = writeBatch(db);
  if (deletedDocId) {
    batch.delete(doc(db, COLLECTION_NAME, deletedDocId));
  }
  remainingJobs.forEach((job, idx) => {
    const ref = job._docId ? doc(db, COLLECTION_NAME, job._docId) : doc(careersCollection);
    batch.set(ref, toPlainJobPayload(job, idx));
  });
  await batch.commit();
}

async function syncCareersOrder(orderedJobs) {
  const batch = writeBatch(db);
  orderedJobs.forEach((job, idx) => {
    const ref = job._docId ? doc(db, COLLECTION_NAME, job._docId) : doc(careersCollection);
    batch.set(ref, toPlainJobPayload(job, idx));
  });
  await batch.commit();
}

async function seedDefaultCareers(defaultJobs) {
  const batch = writeBatch(db);
  defaultJobs.forEach((job, idx) => {
    const docId = job.id || `role-${idx + 1}`;
    batch.set(doc(db, COLLECTION_NAME, docId), toPlainJobPayload(job, idx));
  });
  await batch.commit();
}

async function signInHr(email, password) {
  return signInWithEmailAndPassword(auth, String(email || "").trim(), String(password || ""));
}

async function signOutHr() {
  return signOut(auth);
}

function subscribeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

window.ShoonyanshFirebase = {
  projectId: firebaseConfig.projectId,
  fetchCareers,
  createCareer,
  updateCareer,
  deleteCareerAndSync,
  syncCareersOrder,
  seedDefaultCareers,
  signInHr,
  signOutHr,
  subscribeAuth
};

window.dispatchEvent(new CustomEvent("shoonyansh:firebase-ready", { detail: window.ShoonyanshFirebase }));
