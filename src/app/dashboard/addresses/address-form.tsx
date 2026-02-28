'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUser, useFirestore } from '@/firebase';
import { collection, doc, writeBatch, query, where, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function AddressForm({ onSaveSuccess }: { onSaveSuccess: () => void }) {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const formSchema = z.object({
    street: z.string().min(1, t('validation.street.required')),
    city: z.string().min(1, t('validation.city.required')),
    state: z.string().min(1, t('validation.state.required')),
    zipCode: z.string().min(1, t('validation.zipCode.required')),
    country: z.string().min(1, t('validation.country.required')),
    isDefault: z.boolean().default(false),
  });

  type FormValues = z.infer<typeof formSchema>;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        isDefault: false
    }
  });

  const onSubmit = async (data: FormValues) => {
    if (!user || !firestore) return;
    setLoading(true);

    try {
      const batch = writeBatch(firestore);
      const userDocRef = doc(firestore, 'users', user.uid);
      const addressesRef = collection(firestore, 'users', user.uid, 'addresses');
      
      const newAddressRef = doc(addressesRef);

      const newAddressData = {
        userId: user.uid,
        street: data.street,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        country: data.country,
        isDefault: data.isDefault,
      };

      if (data.isDefault) {
        const q = query(addressesRef, where("isDefault", "==", true));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            batch.update(doc.ref, { isDefault: false });
        });
        batch.update(userDocRef, { defaultAddressId: newAddressRef.id });
      }
      
      batch.set(newAddressRef, newAddressData);

      await batch.commit().catch(serverError => {
          const permissionError = new FirestorePermissionError({
              path: `batch write to /users/${user.uid}/addresses`,
              operation: 'write',
              requestResourceData: data
          });
          errorEmitter.emit('permission-error', permissionError);
          throw serverError;
      });

      toast({
        title: t('dashboard.addresses.saved.title'),
        description: t('dashboard.addresses.saved.description'),
      });
      onSaveSuccess();

    } catch (error) {
      console.error("Failed to save address:", error);
      toast({
        variant: 'destructive',
        title: t('dashboard.addresses.error.title'),
        description: t('dashboard.addresses.error.description'),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="street">{t('dashboard.addresses.form.street')}</Label>
        <Input id="street" {...register('street')} />
        {errors.street && <p className="text-destructive text-sm mt-1">{errors.street.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="city">{t('dashboard.addresses.form.city')}</Label>
          <Input id="city" {...register('city')} />
          {errors.city && <p className="text-destructive text-sm mt-1">{errors.city.message}</p>}
        </div>
        <div>
          <Label htmlFor="state">{t('dashboard.addresses.form.state')}</Label>
          <Input id="state" {...register('state')} />
          {errors.state && <p className="text-destructive text-sm mt-1">{errors.state.message}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="zipCode">{t('dashboard.addresses.form.zipCode')}</Label>
          <Input id="zipCode" {...register('zipCode')} />
          {errors.zipCode && <p className="text-destructive text-sm mt-1">{errors.zipCode.message}</p>}
        </div>
        <div>
          <Label htmlFor="country">{t('dashboard.addresses.form.country')}</Label>
          <Input id="country" {...register('country')} />
          {errors.country && <p className="text-destructive text-sm mt-1">{errors.country.message}</p>}
        </div>
      </div>
      <div className="flex items-center space-x-2 pt-2">
        <Checkbox id="isDefault" {...register('isDefault')} />
        <Label htmlFor="isDefault" className="text-sm font-normal">
          {t('dashboard.addresses.form.isDefault')}
        </Label>
      </div>
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="ghost" onClick={onSaveSuccess}>
          {t('dashboard.addresses.form.cancel')}
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? t('dashboard.addresses.form.saving') : t('dashboard.addresses.form.save')}
        </Button>
      </div>
    </form>
  );
}
