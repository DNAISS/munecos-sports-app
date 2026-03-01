"use client";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { useLanguage } from "@/hooks/use-language";
import { useState, useEffect } from "react";
import type { Category } from "@/lib/types";
import { useFirestore } from "@/firebase";
import { collection, onSnapshot } from "firebase/firestore";

export default function HomeHero() {
  const { locale, t } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const firestore = useFirestore();
  const heroImage = PlaceHolderImages.find((img) => img.id === "hero-main");

  useEffect(() => {
    if (!firestore) return;
    
    const categoriesRef = collection(firestore, 'categories');
    const unsubscribe = onSnapshot(categoriesRef, (snapshot) => {
      const fetchedCategories: Category[] = [];
      snapshot.forEach((doc) => {
        fetchedCategories.push({ id: doc.id, ...doc.data() } as Category);
      });
      setCategories(fetchedCategories);
    });

    return () => unsubscribe();
  }, [firestore]);


  return (
    <>
      <section className="relative w-full h-[50vh] md:h-[60vh] text-white">
        {heroImage && (
          <Image
            src={heroImage.imageUrl}
            alt={heroImage.description}
            fill
            className="object-cover object-center"
            data-ai-hint={heroImage.imageHint}
            priority
          />
        )}
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center p-4">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white drop-shadow-lg font-headline">
            {t('home.hero.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl text-gray-200 drop-shadow-md">
            {t('home.hero.subtitle')}
          </p>
          <Button size="lg" className="mt-8">
            {t('home.hero.cta')}
          </Button>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8 -mt-16 relative z-20">
        <div className="bg-card p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-card-foreground">
            {t('home.search.title')}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input placeholder={t('home.search.keywords')} className="md:col-span-2" />
            <Select>
              <SelectTrigger>
                <SelectValue placeholder={t('home.search.category')} />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name[locale]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button>
              <Search className="mr-2 h-4 w-4" />
              {t('home.search.button')}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
