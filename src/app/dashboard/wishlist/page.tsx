'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Heart } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export default function WishlistPage() {
    const { t } = useLanguage();
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.wishlist.title')}</CardTitle>
                <CardDescription>{t('dashboard.wishlist.description')}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
                    <Heart className="w-16 h-16 text-muted-foreground mb-4" />
                    <h3 className="text-xl font-semibold">{t('dashboard.wishlist.empty.title')}</h3>
                    <p className="text-muted-foreground mt-2">{t('dashboard.wishlist.empty.description')}</p>
                </div>
            </CardContent>
        </Card>
    );
}
