'use client';

import { useState, useEffect } from 'react';
import { useFirestore } from '@/firebase';
import { collection, query, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import { Loader2, PlusCircle } from 'lucide-react';
import type { Category } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function AdminCategoriesPage() {
  const firestore = useFirestore();
  const { locale } = useLanguage();
  const { toast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newCategoryNameEn, setNewCategoryNameEn] = useState('');
  const [newCategoryNameEs, setNewCategoryNameEs] = useState('');

  useEffect(() => {
    if (!firestore) {
      setLoading(false);
      return;
    };

    const categoriesRef = collection(firestore, 'categories');
    const q = query(categoriesRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedCategories: Category[] = [];
      snapshot.forEach((doc) => {
        fetchedCategories.push({ id: doc.id, ...doc.data() } as Category);
      });
      setCategories(fetchedCategories);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching categories: ", error);
      const permissionError = new FirestorePermissionError({
          path: `categories`,
          operation: 'list',
      });
      errorEmitter.emit('permission-error', permissionError);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [firestore]);
  
  const handleCreateCategory = async () => {
    if (!firestore || !newCategoryNameEn.trim() || !newCategoryNameEs.trim()) {
        toast({
            variant: "destructive",
            title: "Validation Error",
            description: "Both English and Spanish names are required.",
        });
        return;
    }
    
    setIsCreating(true);
    
    const categoryData = {
        name: {
            en: newCategoryNameEn,
            es: newCategoryNameEs,
        },
        isActive: true,
        createdAt: serverTimestamp(),
    };
    
    const categoriesRef = collection(firestore, 'categories');
    
    addDoc(categoriesRef, categoryData)
        .then(() => {
            toast({
                title: "Category Created",
                description: `Category "${newCategoryNameEn}" has been successfully created.`,
            });
            setIsDialogOpen(false);
            setNewCategoryNameEn('');
            setNewCategoryNameEs('');
        })
        .catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: categoriesRef.path,
                operation: 'create',
                requestResourceData: categoryData,
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({
                variant: "destructive",
                title: "Creation Failed",
                description: "You do not have permission to create categories.",
            });
        })
        .finally(() => {
            setIsCreating(false);
        });
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Product Categories</CardTitle>
                <CardDescription>
                  Manage your product categories here.
                </CardDescription>
            </div>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                New Category
              </Button>
            </DialogTrigger>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {categories.map((category) => (
                  <div key={category.id} className="p-4 border rounded-lg text-center font-medium bg-muted">
                    {category.name[locale]}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>Create New Category</DialogTitle>
                <DialogDescription>
                    Add a new category to your product catalog.
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name-en" className="text-right">Name (EN)</Label>
                    <Input 
                        id="name-en" 
                        value={newCategoryNameEn}
                        onChange={(e) => setNewCategoryNameEn(e.target.value)}
                        className="col-span-3"
                    />
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name-es" className="text-right">Name (ES)</Label>
                    <Input 
                        id="name-es" 
                        value={newCategoryNameEs}
                        onChange={(e) => setNewCategoryNameEs(e.target.value)}
                        className="col-span-3"
                    />
                </div>
            </div>
            <DialogFooter>
                <Button type="button" onClick={handleCreateCategory} disabled={isCreating}>
                    {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {isCreating ? 'Creating...' : 'Create Category'}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
  );
}
