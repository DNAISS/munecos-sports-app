'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useFirestore, useStorage } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, getDocs } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { Category } from '@/lib/types';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { TagInput } from '@/components/ui/tag-input';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Progress } from '@/components/ui/progress';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const formSchema = z.object({
  titleEn: z.string().min(1, 'English title is required'),
  titleEs: z.string().min(1, 'Spanish title is required'),
  descriptionEn: z.string().min(1, 'English description is required'),
  descriptionEs: z.string().min(1, 'Spanish description is required'),
  price: z.preprocess(
    (a) => parseFloat(z.string().parse(a)),
    z.number().positive('Price must be a positive number')
  ),
  compareAtPrice: z.preprocess(
    (a) => (a === '' ? undefined : parseFloat(z.string().parse(a))),
    z.number().positive('Price must be a positive number').optional()
  ),
  categoryId: z.string().min(1, 'Category is required'),
  images: z
    .instanceof(FileList)
    .refine((files) => files.length > 0, 'At least one image is required.')
    .refine((files) => Array.from(files).every(file => file.size <= MAX_FILE_SIZE), `Each file must be 5MB or less.`),
  sizes: z.array(z.string()).optional(),
  colors: z.array(z.string()).optional(),
  isAvailable: z.boolean().default(true),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewProductPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const storage = useStorage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);


  useEffect(() => {
    if (!firestore) return;
    const fetchCategories = async () => {
      const categoriesRef = collection(firestore, 'categories');
      const q = query(categoriesRef);
      const snapshot = await getDocs(q);
      const fetchedCategories: Category[] = [];
      snapshot.forEach((doc) => {
        fetchedCategories.push({ id: doc.id, ...doc.data() } as Category);
      });
      setCategories(fetchedCategories);
    };
    fetchCategories();
  }, [firestore]);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      isAvailable: true,
      sizes: [],
      colors: [],
    },
  });
  
  const imageFiles = watch('images');

  useEffect(() => {
    if (imageFiles && imageFiles.length > 0) {
      const newPreviews = Array.from(imageFiles).map(file => URL.createObjectURL(file));
      setImagePreviews(newPreviews);
      
      // Cleanup function
      return () => {
        newPreviews.forEach(url => URL.revokeObjectURL(url));
      }
    } else {
      setImagePreviews([]);
    }
  }, [imageFiles]);

  // Helper function to upload files to Firebase Storage
  const uploadFiles = (files: File[]): Promise<string[]> => {
      if (!storage) {
          return Promise.reject("Firebase Storage is not initialized.");
      }

      const uploadPromises = files.map(file => {
          const storageRef = ref(storage, `products/${Date.now()}_${file.name}`);
          const uploadTask = uploadBytesResumable(storageRef, file);

          return new Promise<string>((resolve, reject) => {
              uploadTask.on('state_changed',
                  (snapshot) => {
                      const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                      setUploadProgress(prev => ({ ...prev, [file.name]: progress }));
                  },
                  (error) => {
                      console.error(`Upload failed for ${file.name}:`, error);
                      reject(error);
                  },
                  async () => {
                      try {
                          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                          resolve(downloadURL);
                      } catch (error) {
                          console.error(`Failed to get download URL for ${file.name}:`, error);
                          reject(error);
                      }
                  }
              );
          });
      });

      return Promise.all(uploadPromises);
  };


  const onSubmit = async (data: FormValues) => {
      if (!firestore) return;
      setLoading(true);
      setUploadProgress({});
      let imageUrls: string[] = [];

      // Step 1: Upload images to Firebase Storage
      try {
          const filesToUpload = Array.from(data.images);
          imageUrls = await uploadFiles(filesToUpload);
      } catch (error) {
          console.error("An error occurred during image upload:", error);
          toast({
              variant: 'destructive',
              title: 'Image Upload Failed',
              description: 'You may not have permission to upload files. Please check console for details.',
          });
          setLoading(false);
          setUploadProgress({});
          return; // Stop the process if image upload fails
      }
      
      // Step 2: If image upload is successful, create the product document in Firestore
      const productData = {
          title: { en: data.titleEn, es: data.titleEs },
          description: { en: data.descriptionEn, es: data.descriptionEs },
          price: data.price,
          categoryId: data.categoryId,
          images: imageUrls,
          sizes: data.sizes,
          colors: data.colors,
          isAvailable: data.isAvailable,
          createdAt: serverTimestamp(),
      };
      
      const finalProductData = {
        ...productData,
        ...(data.compareAtPrice && { compareAtPrice: data.compareAtPrice }),
      };

      const productsRef = collection(firestore, 'products');

      addDoc(productsRef, finalProductData)
          .then(() => {
              toast({
                  title: 'Product Created',
                  description: `Product "${data.titleEn}" has been successfully created.`,
              });
              router.push('/admin/products');
          })
          .catch((serverError) => {
              const permissionError = new FirestorePermissionError({
                  path: productsRef.path,
                  operation: 'create',
                  requestResourceData: finalProductData,
              });
              errorEmitter.emit('permission-error', permissionError);
              toast({
                  variant: 'destructive',
                  title: 'Error Creating Product',
                  description: 'Could not save product to database. You may not have permissions.',
              });
          })
          .finally(() => {
              setLoading(false);
              setUploadProgress({});
          });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card>
        <CardHeader>
          <CardTitle>Create New Product</CardTitle>
          <CardDescription>Fill in the details for the new product.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="titleEn">Product Title (EN)</Label>
              <Input id="titleEn" {...register('titleEn')} />
              {errors.titleEn && <p className="text-destructive text-sm mt-1">{errors.titleEn.message}</p>}
            </div>
            <div>
              <Label htmlFor="titleEs">Product Title (ES)</Label>
              <Input id="titleEs" {...register('titleEs')} />
              {errors.titleEs && <p className="text-destructive text-sm mt-1">{errors.titleEs.message}</p>}
            </div>
          </div>
           <div>
              <Label htmlFor="descriptionEn">Description (EN)</Label>
              <Textarea id="descriptionEn" {...register('descriptionEn')} />
              {errors.descriptionEn && <p className="text-destructive text-sm mt-1">{errors.descriptionEn.message}</p>}
            </div>
            <div>
              <Label htmlFor="descriptionEs">Description (ES)</Label>
              <Textarea id="descriptionEs" {...register('descriptionEs')} />
              {errors.descriptionEs && <p className="text-destructive text-sm mt-1">{errors.descriptionEs.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price">Price</Label>
                <Input id="price" type="number" step="0.01" {...register('price')} />
                {errors.price && <p className="text-destructive text-sm mt-1">{errors.price.message}</p>}
              </div>
              <div>
                <Label htmlFor="compareAtPrice">Compare at Price (Optional)</Label>
                <Input id="compareAtPrice" type="number" step="0.01" {...register('compareAtPrice')} />
                {errors.compareAtPrice && <p className="text-destructive text-sm mt-1">{errors.compareAtPrice.message}</p>}
              </div>
            </div>
            <div>
                <Label htmlFor="categoryId">Category</Label>
                <Controller
                    control={control}
                    name="categoryId"
                    render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map(category => (
                                    <SelectItem key={category.id} value={category.id}>
                                        {category.name.en} / {category.name.es}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                />
                 {errors.categoryId && <p className="text-destructive text-sm mt-1">{errors.categoryId.message}</p>}
            </div>
             <div>
                <Label htmlFor="images">Product Images</Label>
                <Input id="images" type="file" multiple accept="image/*" {...register('images')} disabled={loading} />
                <p className="text-xs text-muted-foreground mt-1">Select one or more images (max 5MB each).</p>
                {errors.images && <p className="text-destructive text-sm mt-1">{errors.images.message}</p>}
            </div>

            {imagePreviews.length > 0 && (
                <div className="space-y-2">
                    <Label>Image Previews</Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {imagePreviews.map((preview, index) => {
                            const fileName = imageFiles?.[index]?.name || '';
                            const progress = uploadProgress[fileName];
                            return (
                                <div key={preview} className="relative aspect-square w-full">
                                    <Image src={preview} alt={`preview ${index}`} fill className="rounded-md object-cover" />
                                    {loading && progress !== undefined && (
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-md">
                                            <Progress value={progress} className="h-2 w-4/5" />
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            <div>
                <Label>Sizes</Label>
                <Controller
                    control={control}
                    name="sizes"
                    render={({ field }) => <TagInput {...field} placeholder="e.g., S, M, L, 9, 10..." />}
                />
            </div>
             <div>
                <Label>Colors</Label>
                <Controller
                    control={control}
                    name="colors"
                    render={({ field }) => <TagInput {...field} placeholder="e.g., Red, Blue, Black..." />}
                />
            </div>
             <div className="flex items-center space-x-2">
                <Controller
                    control={control}
                    name="isAvailable"
                    render={({ field }) => (
                         <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                         />
                    )}
                />
                <Label htmlFor="isAvailable">Product is available for purchase</Label>
            </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <Button variant="ghost" asChild>
             <Link href="/admin/products">Cancel</Link>
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {loading ? "Creating..." : "Create Product"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
