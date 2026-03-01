'use client';

import { useState, useEffect, useMemo } from 'react';
import { useUser, useFirestore } from '@/firebase';
import {
  collection,
  query,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  deleteDoc,
  writeBatch,
  getDocs,
  orderBy,
  runTransaction,
  where
} from 'firebase/firestore';
import type { Wishlist, WishlistItem, Product } from '@/lib/types';
import { useLanguage } from '@/hooks/use-language';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem } from '@/components/ui/accordion';
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import ProductCard from '@/components/product-card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Trash2, Move, Loader2, MoreVertical, HeartCrack, ChevronDown } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

function WishlistAccordionItem({
    list,
    allLists,
    onDeleteList,
    onMoveItem,
    onDeleteItem
}: {
    list: Wishlist,
    allLists: Wishlist[],
    onDeleteList: (listId: string) => void,
    onMoveItem: (productId: string, fromListId: string, toListId: string) => void,
    onDeleteItem: (listId: string, productId: string) => void
}) {
    const { t } = useLanguage();
    const { user } = useUser();
    const firestore = useFirestore();
    const [items, setItems] = useState<(WishlistItem & { product: Product })[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || !firestore) return;
        setLoading(true);
        const itemsRef = collection(firestore, 'users', user.uid, 'wishlists', list.id, 'items');
        const q = query(itemsRef, orderBy('addedAt', 'desc'));
        
        const unsubscribe = onSnapshot(q, async (snapshot) => {
            const itemDocs = snapshot.docs;
            if (itemDocs.length === 0) {
                setItems([]);
                setLoading(false);
                return;
            }
            
            const productIds = itemDocs.map(doc => doc.id);
            const addedAtMap = new Map(itemDocs.map(doc => [doc.id, doc.data().addedAt]));

            const productsRef = collection(firestore, 'products');
            const productsQuery = query(productsRef, where('__name__', 'in', productIds));
            
            const productsSnapshot = await getDocs(productsQuery);
            const productsMap = new Map<string, Product>();
            productsSnapshot.forEach(doc => {
                productsMap.set(doc.id, { id: doc.id, ...doc.data() } as Product);
            });

            const fetchedItems = productIds.map(id => {
                const product = productsMap.get(id);
                return {
                    productId: id,
                    addedAt: addedAtMap.get(id),
                    product: product,
                };
            }).filter(item => item.product) as (WishlistItem & { product: Product })[];

            setItems(fetchedItems);
            setLoading(false);

        }, (serverError) => {
            const permissionError = new FirestorePermissionError({
                path: `users/${user.uid}/wishlists/${list.id}/items`,
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user, firestore, list.id]);

    const otherLists = allLists.filter(l => l.id !== list.id);

    return (
         <AccordionItem value={list.id}>
            <AccordionPrimitive.Header className="flex w-full items-center">
                <AccordionPrimitive.Trigger className="flex flex-1 cursor-pointer items-center justify-between py-4 pl-4 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180">
                    <div className="flex items-center gap-4 text-left">
                        <span className="text-lg font-semibold">{list.name}</span>
                        <span className="text-sm text-muted-foreground">({items.length} {t('dashboard.wishlist.items')})</span>
                    </div>
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
                </AccordionPrimitive.Trigger>
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="shrink-0 mx-4 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>{t('dashboard.wishlist.deleteList.confirmTitle')}</AlertDialogTitle>
                            <AlertDialogDescription>
                                {t('dashboard.wishlist.deleteList.confirmDescription').replace('{listName}', list.name)}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDeleteList(list.id)} className="bg-destructive hover:bg-destructive/90">{t('common.delete')}</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </AccordionPrimitive.Header>
            <AccordionContent>
                {loading ? (
                    <div className="flex justify-center p-8">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : items.length === 0 ? (
                     <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
                        <HeartCrack className="w-16 h-16 text-muted-foreground mb-4" />
                        <h3 className="text-xl font-semibold">{t('dashboard.wishlist.empty.title')}</h3>
                        <p className="text-muted-foreground mt-2">{t('dashboard.wishlist.empty.listDescription')}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {items.map(item => item.product && (
                           <div key={item.productId} className="relative group">
                                <ProductCard product={item.product} />
                                <div className="absolute top-2 right-2 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="destructive" size="icon" className="h-8 w-8">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Remove from Wishlist?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Are you sure you want to remove this item from your wishlist?
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => onDeleteItem(list.id, item.productId)}>
                                                    Remove
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                    
                                    {otherLists.length > 0 && (
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="secondary" size="icon" className="h-8 w-8">
                                                    <Move className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent>
                                                {otherLists.map(otherList => (
                                                    <DropdownMenuItem key={otherList.id} onClick={() => onMoveItem(item.productId, list.id, otherList.id)}>
                                                        {t('dashboard.wishlist.move.to').replace('{listName}', otherList.name)}
                                                    </DropdownMenuItem>
                                                ))}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </AccordionContent>
        </AccordionItem>
    );
}


export default function WishlistPage() {
    const { t } = useLanguage();
    const { user, loading: userLoading } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();

    const [wishlists, setWishlists] = useState<Wishlist[]>([]);
    const [loading, setLoading] = useState(true);
    const [newListName, setNewListName] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    
    useEffect(() => {
        if (user && firestore) {
            const q = query(collection(firestore, 'users', user.uid, 'wishlists'), orderBy('createdAt', 'asc'));
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const lists = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Wishlist));
                setWishlists(lists);
                setLoading(false);
            }, (serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: `users/${user.uid}/wishlists`,
                    operation: 'list',
                });
                errorEmitter.emit('permission-error', permissionError);
                setLoading(false);
            });

            return () => unsubscribe();
        } else if (!userLoading) {
            setLoading(false);
        }
    }, [user, firestore, userLoading]);

    const handleCreateList = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newListName.trim() || !user || !firestore) return;

        setIsCreating(true);
        const collectionRef = collection(firestore, 'users', user.uid, 'wishlists');
        const data = {
            name: newListName,
            userId: user.uid,
            createdAt: serverTimestamp()
        };
        addDoc(collectionRef, data)
        .then(() => {
            toast({ title: t('dashboard.wishlist.created.title'), description: t('dashboard.wishlist.created.description').replace('{listName}', newListName) });
            setNewListName('');
        }).catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: collectionRef.path,
                operation: 'create',
                requestResourceData: data
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: t('error.title'), description: t('dashboard.wishlist.error.create') });
        }).finally(() => {
            setIsCreating(false);
        });
    };
    
    const handleDeleteList = async (listId: string) => {
        if (!user || !firestore) return;
        try {
            await runTransaction(firestore, async (transaction) => {
                const listRef = doc(firestore, 'users', user.uid, 'wishlists', listId);
                const itemsRef = collection(firestore, 'users', user.uid, 'wishlists', listId, 'items');
                const itemsSnapshot = await getDocs(itemsRef);
                itemsSnapshot.forEach(itemDoc => {
                    transaction.delete(itemDoc.ref);
                });
                transaction.delete(listRef);
            });
             toast({ title: t('dashboard.wishlist.deleted.title') });
        } catch (error) {
            const permissionError = new FirestorePermissionError({
                path: `users/${user.uid}/wishlists/${listId}`,
                operation: 'delete',
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: t('error.title'), description: t('dashboard.wishlist.error.delete') });
        }
    };

    const handleMoveItem = async (productId: string, fromListId: string, toListId: string) => {
        if (!user || !firestore) return;
        const fromRef = doc(firestore, 'users', user.uid, 'wishlists', fromListId, 'items', productId);
        const toRef = doc(firestore, 'users', user.uid, 'wishlists', toListId, 'items', productId);
        
        const batch = writeBatch(firestore);
        batch.set(toRef, { addedAt: serverTimestamp() });
        batch.delete(fromRef);
        batch.commit()
        .then(() => {
            toast({ title: t('dashboard.wishlist.move.success') });
        })
        .catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: `batch write`,
                operation: 'write',
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: t('error.title'), description: t('dashboard.wishlist.error.move') });
        });
    };

    const handleDeleteItem = async (listId: string, productId: string) => {
        if (!user || !firestore) return;
        const docRef = doc(firestore, 'users', user.uid, 'wishlists', listId, 'items', productId);
        deleteDoc(docRef)
        .then(() => {
            toast({ title: t('dashboard.wishlist.item.deleted') });
        })
        .catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'delete',
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: t('error.title'), description: t('dashboard.wishlist.error.item.delete') });
        });
    };

    const openAccordionItem = useMemo(() => {
        if (wishlists.length > 0) return [wishlists[0].id];
        return [];
    }, [wishlists]);


    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="h-10 w-10 animate-spin" />
            </div>
        );
    }
    
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('dashboard.wishlist.create.title')}</CardTitle>
                    <CardDescription>{t('dashboard.wishlist.create.description')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleCreateList} className="flex gap-2">
                        <Input 
                            placeholder={t('dashboard.wishlist.form.name.placeholder')}
                            value={newListName}
                            onChange={(e) => setNewListName(e.target.value)}
                            disabled={isCreating}
                        />
                        <Button type="submit" disabled={!newListName.trim() || isCreating}>
                            {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : t('common.create')}
                        </Button>
                    </form>
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>{t('dashboard.wishlist.title')}</CardTitle>
                    <CardDescription>{t('dashboard.wishlist.description')}</CardDescription>
                </CardHeader>
                <CardContent>
                    {wishlists.length === 0 ? (
                        <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
                            <HeartCrack className="w-16 h-16 text-muted-foreground mb-4" />
                            <h3 className="text-xl font-semibold">{t('dashboard.wishlist.empty.title')}</h3>
                            <p className="text-muted-foreground mt-2">{t('dashboard.wishlist.empty.description')}</p>
                        </div>
                    ) : (
                         <Accordion type="multiple" defaultValue={openAccordionItem} className="w-full">
                           {wishlists.map(list => (
                               <WishlistAccordionItem 
                                   key={list.id} 
                                   list={list}
                                   allLists={wishlists}
                                   onDeleteList={handleDeleteList}
                                   onDeleteItem={handleDeleteItem}
                                   onMoveItem={handleMoveItem}
                                />
                           ))}
                        </Accordion>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
