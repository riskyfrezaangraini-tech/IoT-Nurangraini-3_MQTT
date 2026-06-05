/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDvYBzlLxq0UJestlIFOOQpKU4WzpEqFaw",
  authDomain: "nurangraini-fc353.firebaseapp.com",
  databaseURL: "https://nurangraini-fc353-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "nurangraini-fc353",
  storageBucket: "nurangraini-fc353.firebasestorage.app",
  messagingSenderId: "908517850082",
  appId: "1:908517850082:web:d65101ae64e141434817bb",
  measurementId: "G-76CW69R2S6"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
