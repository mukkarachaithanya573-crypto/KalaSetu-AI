import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import { getAnalytics, isSupported as isAnalyticsSupported, logEvent } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-analytics.js';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  getDatabase,
  ref as rtdbRef,
  get as rtdbGet,
  set as rtdbSet,
  update as rtdbUpdate,
  push as rtdbPush,
  remove as rtdbRemove,
  onValue as rtdbOnValue
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js';
import {
  getFirestore,
  doc as fsDoc,
  getDoc as fsGetDoc,
  setDoc as fsSetDoc,
  updateDoc as fsUpdateDoc,
  deleteDoc as fsDeleteDoc,
  collection as fsCollection,
  getDocs as fsGetDocs,
  addDoc as fsAddDoc,
  onSnapshot as fsOnSnapshot,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  uploadString,
  getDownloadURL
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-storage.js';

const firebaseConfig = {
  apiKey: 'AIzaSyDYKguGlcOEjtR6H0bAZU0ZKvRDf08vKHk',
  authDomain: 'kalasetu-ai-c4aa9.firebaseapp.com',
  databaseURL: 'https://kalasetu-ai-c4aa9-default-rtdb.firebaseio.com',
  projectId: 'kalasetu-ai-c4aa9',
  storageBucket: 'kalasetu-ai-c4aa9.firebasestorage.app',
  messagingSenderId: '1024789867550',
  appId: '1:1024789867550:web:51bc5fec0fc6f07d52520f',
  measurementId: 'G-H61Q91SK0M'
};

const KS = (window.KalaSetu = window.KalaSetu || {});
const CLIENT_ID = 'ks-' + Math.random().toString(36).slice(2, 10);

const SHARED_KEYS = [
  'users',
  'products',
  'orders',
  'materials',
  'materialOrders',
  'schemes',
  'schemeApplications',
  'disputes',
  'courses',
  'workshops',
  'certificates',
  'verifierStats',
  'telemetryLoops',
  'historicalGiRecords',
  'bulletins'
];

/** Strip undefined values and sensitive password fields before writing to Firebase. */
function cleanForFirebase(value) {
  if (value === undefined) return null;
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => cleanForFirebase(item));
  const out = {};
  Object.entries(value).forEach(([k, v]) => {
    if (k === 'password' || v === undefined) return;
    out[k] = cleanForFirebase(v);
  });
  return out;
}

function extractSharedSnapshot(state) {
  const snap = {};
  SHARED_KEYS.forEach((key) => {
    if (state && state[key] !== undefined) {
      snap[key] = cleanForFirebase(state[key]);
    }
  });
  return snap;
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const rtdb = getDatabase(app);
const firestore = getFirestore(app);
const storage = getStorage(app);

let analytics = null;
isAnalyticsSupported()
  .then((supported) => {
    if (supported) analytics = getAnalytics(app);
  })
  .catch(() => {});

let sharedUnsub = null;
let syncTimer = null;
let lastWrittenHash = '';

const fbApi = {
  ready: true,
  connected: false,
  lastError: null,
  clientId: CLIENT_ID,
  config: firebaseConfig,
  app,
  authInstance: auth,
  rtdbInstance: rtdb,
  firestoreInstance: firestore,
  storageInstance: storage,

  analytics: {
    log(eventName, params = {}) {
      if (!analytics) return;
      try {
        logEvent(analytics, eventName, cleanForFirebase(params));
      } catch (e) {}
    }
  },

  rtdb: {
    async read(path) {
      const snap = await rtdbGet(rtdbRef(rtdb, path));
      return snap.exists() ? snap.val() : null;
    },
    async write(path, data) {
      await rtdbSet(rtdbRef(rtdb, path), cleanForFirebase(data));
      return true;
    },
    async update(path, patch) {
      await rtdbUpdate(rtdbRef(rtdb, path), cleanForFirebase(patch));
      return true;
    },
    async push(path, item) {
      const newRef = await rtdbPush(rtdbRef(rtdb, path), cleanForFirebase(item));
      return newRef.key;
    },
    async remove(path) {
      await rtdbRemove(rtdbRef(rtdb, path));
      return true;
    },
    listen(path, callback, onError) {
      return rtdbOnValue(
        rtdbRef(rtdb, path),
        (snap) => callback(snap.exists() ? snap.val() : null),
        onError
      );
    }
  },

  firestore: {
    async getDoc(colName, docId) {
      const snap = await fsGetDoc(fsDoc(firestore, colName, String(docId)));
      return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    },
    async setDoc(colName, docId, data, merge = true) {
      await fsSetDoc(
        fsDoc(firestore, colName, String(docId)),
        { ...cleanForFirebase(data), updatedAt: serverTimestamp() },
        { merge }
      );
      return true;
    },
    async updateDoc(colName, docId, patch) {
      await fsUpdateDoc(fsDoc(firestore, colName, String(docId)), {
        ...cleanForFirebase(patch),
        updatedAt: serverTimestamp()
      });
      return true;
    },
    async deleteDoc(colName, docId) {
      await fsDeleteDoc(fsDoc(firestore, colName, String(docId)));
      return true;
    },
    async listDocs(colName) {
      const snap = await fsGetDocs(fsCollection(firestore, colName));
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    async addDoc(colName, data) {
      const created = await fsAddDoc(fsCollection(firestore, colName), {
        ...cleanForFirebase(data),
        createdAt: serverTimestamp()
      });
      return created.id;
    },
    listenDoc(colName, docId, callback, onError) {
      return fsOnSnapshot(
        fsDoc(firestore, colName, String(docId)),
        (snap) => callback(snap.exists() ? { id: snap.id, ...snap.data() } : null),
        onError
      );
    }
  },

  storage: {
    async uploadFile(path, file) {
      const ref = storageRef(storage, path);
      await uploadBytes(ref, file);
      return getDownloadURL(ref);
    },
    async uploadDataUrl(path, dataUrl) {
      const ref = storageRef(storage, path);
      await uploadString(ref, dataUrl, 'data_url');
      return getDownloadURL(ref);
    }
  },

  auth: {
    getCurrentUser() {
      return auth.currentUser;
    },

    async setKeepSignedIn(keepAuth) {
      try {
        await setPersistence(auth, keepAuth ? browserLocalPersistence : browserSessionPersistence);
      } catch (e) {}
    },

    async saveUserProfile(uid, profile) {
      if (!uid || !profile) return;
      const safeProfile = cleanForFirebase({ ...profile, uid });
      await Promise.allSettled([
        fbApi.rtdb.write(`kalasetu/users/${uid}`, safeProfile),
        fbApi.firestore.setDoc('users', uid, safeProfile, true)
      ]);
      if (auth.currentUser && auth.currentUser.uid === uid && safeProfile.name) {
        try {
          await updateProfile(auth.currentUser, { displayName: safeProfile.name });
        } catch (e) {}
      }
    },

    async getUserProfile(uid) {
      if (!uid) return null;
      try {
        const fromRtdb = await fbApi.rtdb.read(`kalasetu/users/${uid}`);
        if (fromRtdb) return fromRtdb;
      } catch (e) {}
      try {
        return await fbApi.firestore.getDoc('users', uid);
      } catch (e) {
        return null;
      }
    },

    async signUp({ email, password, profile, keepAuth = true }) {
      await fbApi.auth.setKeepSignedIn(keepAuth);
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (profile && profile.name) {
        try {
          await updateProfile(cred.user, { displayName: profile.name });
        } catch (e) {}
      }
      const fullProfile = { ...profile, uid: cred.user.uid, email: cred.user.email || email };
      await fbApi.auth.saveUserProfile(cred.user.uid, fullProfile);
      fbApi.analytics.log('sign_up', { method: 'email', roleId: fullProfile.roleId });
      return { cred, profile: fullProfile };
    },

    async signIn({ email, password, keepAuth = true }) {
      await fbApi.auth.setKeepSignedIn(keepAuth);
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const profile = await fbApi.auth.getUserProfile(cred.user.uid);
      fbApi.analytics.log('login', { method: 'email' });
      return { cred, profile };
    },

    async signOut() {
      await signOut(auth);
      fbApi.analytics.log('logout');
    },

    async sendPasswordReset(email) {
      await sendPasswordResetEmail(auth, email);
      return true;
    },

    onAuthChanged(cb) {
      return onAuthStateChanged(auth, cb);
    }
  },

  async pushSharedStateNow(state) {
    const payload = {
      ...extractSharedSnapshot(state),
      _meta: {
        updatedBy: CLIENT_ID,
        updatedAt: Date.now()
      }
    };
    const serialized = JSON.stringify(extractSharedSnapshot(state));
    if (serialized === lastWrittenHash) return;
    lastWrittenHash = serialized;

    const results = await Promise.allSettled([
      fbApi.rtdb.write('kalasetu/shared', payload),
      fbApi.firestore.setDoc('kalasetu', 'shared', payload, true)
    ]);

    const anyOk = results.some((r) => r.status === 'fulfilled');
    if (anyOk) {
      fbApi.connected = true;
      fbApi.lastError = null;
    } else {
      const err = results.find((r) => r.reason)?.reason;
      fbApi.lastError = err ? (err.code || err.message) : 'sync-failed';
    }
  },

  scheduleSharedSync(state) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      fbApi.pushSharedStateNow(state).catch(() => {});
    }, 280);
  },

  async startSharedSync(onRemoteSnapshot) {
    if (sharedUnsub) {
      sharedUnsub();
      sharedUnsub = null;
    }

    // Attempt initial seed if RTDB is empty and writable
    try {
      const existing = await fbApi.rtdb.read('kalasetu/shared');
      if (!existing && KS.store) {
        await fbApi.pushSharedStateNow(KS.store.getState());
      } else if (existing) {
        fbApi.connected = true;
        fbApi.lastError = null;
        if (onRemoteSnapshot) onRemoteSnapshot(existing);
      }
    } catch (e) {
      fbApi.lastError = e.code || e.message;
    }

    sharedUnsub = fbApi.rtdb.listen(
      'kalasetu/shared',
      (val) => {
        fbApi.connected = true;
        fbApi.lastError = null;
        if (!val) return;
        if (val._meta && val._meta.updatedBy === CLIENT_ID) return;
        if (onRemoteSnapshot) onRemoteSnapshot(val);
      },
      (err) => {
        fbApi.lastError = err ? (err.code || err.message) : 'listen-error';
      }
    );
  }
};

KS.firebase = fbApi;
fbApi.analytics.log('app_initialized', { projectId: firebaseConfig.projectId });

if (KS.store && typeof KS.store.attachFirebase === 'function') {
  KS.store.attachFirebase(fbApi);
}
