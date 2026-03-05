'use client';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseAuthUser } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { useAuth, useFirestore } from '../provider';
import type { User } from '@/lib/types';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export function useUser() {
  const auth = useAuth();
  const firestore = useFirestore();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth || !firestore) {
        // If firebase services are not available, stop loading.
        setLoading(false);
        return;
    }

    const unsubscribe = onAuthStateChanged(auth, (authUser: FirebaseAuthUser | null) => {
      if (authUser) {
        const userDocRef = doc(firestore, `users/${authUser.uid}`);
        const unsubDoc = onSnapshot(userDocRef, (doc) => {
          if (doc.exists()) {
            // If the user document exists, merge auth and firestore data
            const userData = doc.data() as User;
            setUser({
              ...authUser,
              ...userData,
            });
          } else {
            // If the user document doesn't exist, the user profile is incomplete.
            // Treat them as not fully logged in by setting user to null.
            console.error(`User document not found for UID: ${authUser.uid}`);
            setUser(null);
          }
          setLoading(false);
        }, (error) => {
            const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'get',
            });
            errorEmitter.emit('permission-error', permissionError);
            setUser(null);
            setLoading(false);
        });
        return () => unsubDoc();
      } else {
        // No authenticated user from Firebase Auth.
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [auth, firestore]);

  return { user, loading };
}
