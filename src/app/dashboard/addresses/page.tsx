'use client';

import { useState, useEffect } from "react";
import { useUser, useFirestore } from "@/firebase";
import { collection, query, onSnapshot } from 'firebase/firestore';
import type { Address } from "@/lib/types";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, PlusCircle } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { AddressForm } from "./address-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

export default function AddressesPage() {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    if (user && firestore) {
      const addressesRef = collection(firestore, 'users', user.uid, 'addresses');
      const q = query(addressesRef);
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const userAddresses: Address[] = [];
        querySnapshot.forEach((doc) => {
          userAddresses.push({ id: doc.id, ...doc.data() } as Address);
        });
        setAddresses(userAddresses);
        setLoading(false);
      }, (error) => {
        const permissionError = new FirestorePermissionError({
            path: `users/${user.uid}/addresses`,
            operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setLoading(false);
      });

      return () => unsubscribe();
    } else if (!user) {
        setLoading(false);
    }
  }, [user, firestore]);
  
  return (
    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t('dashboard.addresses.title')}</CardTitle>
            <CardDescription>{t('dashboard.addresses.description')}</CardDescription>
          </div>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              {t('dashboard.addresses.add')}
            </Button>
          </DialogTrigger>
        </CardHeader>
        <CardContent>
          {loading ? (
             <div className="grid gap-4 md:grid-cols-2">
                <Skeleton className="h-40" />
                <Skeleton className="h-40" />
             </div>
          ) : addresses.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
              <MapPin className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold">{t('dashboard.addresses.empty.title')}</h3>
              <p className="text-muted-foreground mt-2">{t('dashboard.addresses.empty.description')}</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {addresses.map((address) => (
                <Card key={address.id} className={address.isDefault ? 'border-primary' : ''}>
                  <CardHeader>
                      <CardTitle className="text-lg flex justify-between items-center">
                          Address
                          {address.isDefault && <span className="text-xs bg-primary text-primary-foreground rounded-full px-2 py-1">Default</span>}
                      </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1 text-sm text-muted-foreground">
                    <p className="text-foreground font-medium">{address.street}</p>
                    <p>{address.city}, {address.state} {address.zipCode}</p>
                    <p>{address.country}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t('dashboard.addresses.form.title')}</DialogTitle>
        </DialogHeader>
        <AddressForm onSaveSuccess={() => setIsFormOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
