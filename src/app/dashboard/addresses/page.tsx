'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PlusCircle, MapPin } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useUser, useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const getAddressSchema = (t: (key: string) => string) => z.object({
  street: z.string().min(1, t('validation.street.required')),
  city: z.string().min(1, t('validation.city.required')),
  state: z.string().min(1, t('validation.state.required')),
  zipCode: z.string().min(1, t('validation.zipCode.required')),
  country: z.string().min(1, t('validation.country.required')),
  isDefault: z.boolean().default(false),
});

type AddressFormValues = z.infer<ReturnType<typeof getAddressSchema>>;

// Mock Address type for now
interface Address extends AddressFormValues {
  id: string;
  userId: string;
}

export default function AddressesPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // TODO: Replace with useCollection to fetch real addresses
  const [addresses, setAddresses] = useState<Address[]>([]);

  const addressSchema = getAddressSchema(t as (key: string) => string);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
  });

  const onSubmit = (data: AddressFormValues) => {
    if (!user || !firestore) return;
    setLoading(true);

    const addressesRef = collection(firestore, `users/${user.uid}/addresses`);
    const newAddressData = { ...data, userId: user.uid };

    addDoc(addressesRef, newAddressData)
      .then(() => {
        toast({
          title: t('dashboard.addresses.saved.title'),
          description: t('dashboard.addresses.saved.description'),
        });
        reset();
        setIsOpen(false);
      })
      .catch((error) => {
        console.error("Error saving address: ", error);
        const permissionError = new FirestorePermissionError({
          path: addressesRef.path,
          operation: 'create',
          requestResourceData: newAddressData,
        });
        errorEmitter.emit('permission-error', permissionError);
        
        toast({
          variant: "destructive",
          title: t('dashboard.addresses.error.title'),
          description: t('dashboard.addresses.error.description'),
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>{t('dashboard.addresses.title')}</CardTitle>
          <CardDescription>{t('dashboard.addresses.description')}</CardDescription>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              {t('dashboard.addresses.add')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{t('dashboard.addresses.form.title')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="street">{t('dashboard.addresses.form.street')}</Label>
                <Input id="street" {...register('street')} />
                {errors.street && <p className="text-sm text-destructive">{errors.street.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="city">{t('dashboard.addresses.form.city')}</Label>
                    <Input id="city" {...register('city')} />
                    {errors.city && <p className="text-sm text-destructive">{errors.city.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="state">{t('dashboard.addresses.form.state')}</Label>
                    <Input id="state" {...register('state')} />
                    {errors.state && <p className="text-sm text-destructive">{errors.state.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="zipCode">{t('dashboard.addresses.form.zipCode')}</Label>
                    <Input id="zipCode" {...register('zipCode')} />
                    {errors.zipCode && <p className="text-sm text-destructive">{errors.zipCode.message}</p>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="country">{t('dashboard.addresses.form.country')}</Label>
                    <Input id="country" {...register('country')} />
                    {errors.country && <p className="text-sm text-destructive">{errors.country.message}</p>}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="isDefault" {...register('isDefault')} />
                <Label htmlFor="isDefault" className="text-sm font-normal">
                  {t('dashboard.addresses.form.isDefault')}
                </Label>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="ghost">{t('dashboard.addresses.form.cancel')}</Button>
                </DialogClose>
                <Button type="submit" disabled={loading}>
                  {loading ? t('dashboard.addresses.form.saving') : t('dashboard.addresses.form.save')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {addresses.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
            <MapPin className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold">{t('dashboard.addresses.empty.title')}</h3>
            <p className="text-muted-foreground mt-2">{t('dashboard.addresses.empty.description')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Later, map over addresses here */}
            {addresses.map(address => <p key={address.id}>{address.street}</p>)}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
