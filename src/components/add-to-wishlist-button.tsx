'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { collection, addDoc, setDoc, doc, onSnapshot, serverTimestamp, query, orderBy } from 'firebase/firestore';
import type { Wishlist } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Heart, Loader2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from './ui/input';

interface AddToWishlistButtonProps {
  productId: string;
  variant?: 'button' | 'icon';
}

export default function AddToWishlistButton({ productId, variant = 'icon' }: AddToWishlistButtonProps) {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useLanguage();

  const [wishlists, setWishlists] = useState<Wishlist[]>([]);
  const [loading, setLoading] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [selectedListId, setSelectedListId] = useState<string | undefined>();
  const [newListName, setNewListName] = useState('');

  useEffect(() => {
    if (!user || !firestore || !popoverOpen) return;

    setLoading(true);
    const q = query(collection(firestore, 'users', user.uid, 'wishlists'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const lists = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Wishlist));
      setWishlists(lists);
      if (lists.length > 0) {
        setSelectedListId(lists[0].id);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, firestore, popoverOpen]);

  const handleAddToWishlist = async (listId: string) => {
    if (!user || !firestore) return;

    const itemRef = doc(firestore, 'users', user.uid, 'wishlists', listId, 'items', productId);
    try {
      await setDoc(itemRef, { addedAt: serverTimestamp() });
      const listName = wishlists.find(l => l.id === listId)?.name || t('dashboard.wishlist.defaultName');
      toast({
        title: t('dashboard.wishlist.added.title'),
        description: t('dashboard.wishlist.added.description').replace('{listName}', listName),
      });
    } catch (error) {
      console.error(error);
      toast({ variant: 'destructive', title: t('error.title'), description: t('error.generic') });
    } finally {
      setPopoverOpen(false);
    }
  };

  const handleCreateAndAdd = async () => {
    if (!user || !firestore || !newListName.trim()) return;

    try {
      const listCollectionRef = collection(firestore, 'users', user.uid, 'wishlists');
      const newListDoc = await addDoc(listCollectionRef, {
        name: newListName,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      await handleAddToWishlist(newListDoc.id);
      setNewListName('');
    } catch (error) {
       console.error(error);
       toast({ variant: 'destructive', title: t('error.title'), description: t('dashboard.wishlist.error.create') });
    }
  };

  const handleDefaultAdd = async () => {
    if (!user || !firestore) return;
    setLoading(true);
    try {
        const listCollectionRef = collection(firestore, 'users', user.uid, 'wishlists');
        const newListDoc = await addDoc(listCollectionRef, {
            name: t('dashboard.wishlist.defaultName'),
            userId: user.uid,
            createdAt: serverTimestamp(),
        });
        await handleAddToWishlist(newListDoc.id);
    } catch (error) {
        console.error(error);
        toast({ variant: 'destructive', title: t('error.title'), description: t('dashboard.wishlist.error.create') });
    } finally {
        setLoading(false);
        setPopoverOpen(false);
    }
  }

  const handleTriggerClick = () => {
    if (!user) {
      router.push(`/login?redirect=/product/${productId}`);
      return;
    }
    setPopoverOpen(true);
  };

  return (
    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        {variant === 'icon' ? (
          <Button size="icon" variant="outline" onClick={handleTriggerClick} className="border-primary text-primary hover:bg-primary hover:text-primary-foreground">
            <Heart className="h-5 w-5" />
            <span className="sr-only">{t('dashboard.wishlist.add.button')}</span>
          </Button>
        ) : (
          <Button size="lg" variant="outline" onClick={handleTriggerClick} className="w-full md:w-auto">
            <Heart className="mr-2 h-5 w-5" />
            {t('dashboard.wishlist.add.button')}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">{t('dashboard.wishlist.add.title')}</h4>
            <p className="text-sm text-muted-foreground">{t('dashboard.wishlist.add.description')}</p>
          </div>
          {loading ? (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : wishlists.length === 0 ? (
            <Button onClick={handleDefaultAdd}>{t('dashboard.wishlist.add.default')}</Button>
          ) : (
            <div className="grid gap-4">
              <RadioGroup value={selectedListId} onValueChange={setSelectedListId} className="grid gap-2">
                {wishlists.map(list => (
                  <div key={list.id} className="flex items-center space-x-2">
                    <RadioGroupItem value={list.id} id={`r-${list.id}`} />
                    <Label htmlFor={`r-${list.id}`}>{list.name}</Label>
                  </div>
                ))}
              </RadioGroup>
              <Button onClick={() => selectedListId && handleAddToWishlist(selectedListId)} disabled={!selectedListId}>
                {t('dashboard.wishlist.add.submit')}
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-popover px-2 text-muted-foreground">{t('common.or')}</span>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-list-name">{t('dashboard.wishlist.form.newList')}</Label>
                <div className="flex gap-2">
                  <Input 
                    id="new-list-name" 
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder={t('dashboard.wishlist.form.name.placeholder')}
                   />
                  <Button onClick={handleCreateAndAdd} disabled={!newListName.trim()}>
                    {t('common.create')}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
