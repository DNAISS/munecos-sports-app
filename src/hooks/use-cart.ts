'use client';
import { useState, useEffect } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import type { CartItem } from '@/lib/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useCart() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && firestore) {
      setLoading(true);
      const cartRef = collection(firestore, 'users', user.uid, 'cart');
      const q = query(cartRef, orderBy('addedAt', 'desc'));
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const items: CartItem[] = [];
        querySnapshot.forEach((doc) => {
          items.push({ id: doc.id, ...doc.data() } as CartItem);
        });
        setCartItems(items);
        setLoading(false);
      }, (error) => {
        const permissionError = new FirestorePermissionError({
            path: `users/${user.uid}/cart`,
            operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setLoading(false);
      });

      return () => unsubscribe();
    } else if (!user) {
      // If user logs out, clear the cart and stop loading
      setCartItems([]);
      setLoading(false);
    }
  }, [user, firestore]);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  return { cartItems, loading, cartCount, subtotal };
}
