"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wand2 } from 'lucide-react';

import {
  generateProductDescription,
  type GenerateProductDescriptionInput,
  type GenerateProductDescriptionOutput,
} from '@/ai/flows/generate-product-description-flow';

import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  productName: z.string().min(3, 'Product name is required'),
  category: z.string().min(3, 'Category is required'),
  features: z.string().min(10, 'Please list at least one feature'),
  keywords: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function AiGenerator() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateProductDescriptionOutput | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    setResult(null);

    const input: GenerateProductDescriptionInput = {
      productName: data.productName,
      category: data.category,
      features: data.features.split('\n').filter((f) => f.trim() !== ''),
      keywords: data.keywords?.split(',').map((k) => k.trim()),
      tone: 'sporty, energetic',
    };

    try {
      const output = await generateProductDescription(input);
      setResult(output);
    } catch (error) {
      console.error('Error generating description:', error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Could not generate product descriptions. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="text-primary" />
          {t('ai.generator.title')}
        </CardTitle>
        <CardDescription>Fill in the product details to generate descriptions.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="productName">{t('ai.generator.productName')}</Label>
            <Input id="productName" {...register('productName')} />
            {errors.productName && <p className="text-destructive text-sm mt-1">{errors.productName.message}</p>}
          </div>
          <div>
            <Label htmlFor="category">{t('ai.generator.category')}</Label>
            <Input id="category" {...register('category')} />
            {errors.category && <p className="text-destructive text-sm mt-1">{errors.category.message}</p>}
          </div>
          <div>
            <Label htmlFor="features">{t('ai.generator.features')}</Label>
            <Textarea id="features" {...register('features')} rows={4} />
            {errors.features && <p className="text-destructive text-sm mt-1">{errors.features.message}</p>}
          </div>
          <div>
            <Label htmlFor="keywords">{t('ai.generator.keywords')}</Label>
            <Input id="keywords" {...register('keywords')} />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? t('ai.generator.button.loading') : t('ai.generator.button')}
          </Button>
        </form>

        {result && (
          <div className="mt-6 space-y-4 border-t pt-4">
             <div>
              <Label htmlFor="descriptionEn">{t('ai.generator.descriptionEn')}</Label>
              <Textarea id="descriptionEn" value={result.descriptionEn} readOnly rows={5} />
            </div>
             <div>
              <Label htmlFor="descriptionEs">{t('ai.generator.descriptionEs')}</Label>
              <Textarea id="descriptionEs" value={result.descriptionEs} readOnly rows={5} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
