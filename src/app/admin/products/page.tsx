'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useFirestore } from "@/firebase";
import { collection, query, onSnapshot, getDocs } from 'firebase/firestore';
import type { Product, Category } from "@/lib/types";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2, ImageIcon } from "lucide-react";
import AiGenerator from "./ai-generator";

export default function AdminProductsPage() {
  const firestore = useFirestore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firestore) return;

    const fetchCategories = async () => {
        const catRef = collection(firestore, 'categories');
        const catSnap = await getDocs(catRef);
        const catMap = new Map<string, string>();
        catSnap.forEach(doc => {
            const data = doc.data() as any; // Firestore data is not strictly typed as Category here
            catMap.set(doc.id, data.name.en);
        });
        setCategories(catMap);
    };

    fetchCategories().then(() => {
        const productsRef = collection(firestore, 'products');
        const q = query(productsRef);
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedProducts: Product[] = [];
            snapshot.forEach((doc) => {
                fetchedProducts.push({ id: doc.id, ...doc.data() } as Product);
            });
            setProducts(fetchedProducts);
            setLoading(false);
        }, (error) => {
            const permissionError = new FirestorePermissionError({
                path: 'products',
                operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
            setLoading(false);
        });
        return () => unsubscribe();
    });

  }, [firestore]);
  
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Product Catalog</CardTitle>
           <Button asChild>
              <Link href="/admin/products/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                New Product
              </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
             <div className="flex justify-center items-center py-10">
                <Loader2 className="h-8 w-8 animate-spin" />
             </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Image</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                        {product.images && product.images.length > 0 ? (
                            <Image 
                                src={product.images[0]} 
                                alt={product.title.en} 
                                width={40} 
                                height={40}
                                className="rounded-md object-cover aspect-square"
                            />
                        ) : (
                            <div className="w-10 h-10 flex items-center justify-center bg-muted rounded-md">
                                <ImageIcon className="w-5 h-5 text-muted-foreground" />
                            </div>
                        )}
                    </TableCell>
                    <TableCell className="font-medium">{product.title.en}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{categories.get(product.categoryId) || 'N/A'}</Badge>
                    </TableCell>
                     <TableCell>
                      <Badge variant={product.isAvailable ? 'default' : 'secondary'}>
                        {product.isAvailable ? 'Available' : 'Unavailable'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">${product.price.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
      <div className="lg:col-span-1">
         <AiGenerator />
      </div>
    </div>
  );
}
