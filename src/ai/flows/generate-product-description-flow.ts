'use server';
/**
 * @fileOverview A Genkit flow for generating product descriptions using AI.
 *
 * - generateProductDescription - A function that handles the product description generation process.
 * - GenerateProductDescriptionInput - The input type for the generateProductDescription function.
 * - GenerateProductDescriptionOutput - The return type for the generateProductDescription function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateProductDescriptionInputSchema = z.object({
  productName: z.string().describe('The name of the product.'),
  category: z.string().describe('The category of the product (e.g., "running shoes", "basketball jersey").'),
  features: z.array(z.string()).describe('A list of key features or selling points of the product.'),
  keywords: z.array(z.string()).optional().describe('Optional SEO keywords for the product.'),
  targetAudience: z.string().optional().describe('Optional description of the target audience for the product.'),
  tone: z.string().optional().describe('Optional desired tone for the description (e.g., "sporty", "energetic", "professional").'),
});
export type GenerateProductDescriptionInput = z.infer<typeof GenerateProductDescriptionInputSchema>;

const GenerateProductDescriptionOutputSchema = z.object({
  descriptionEn: z.string().describe('The generated product description in English.'),
  descriptionEs: z.string().describe('The generated product description in Spanish.'),
});
export type GenerateProductDescriptionOutput = z.infer<typeof GenerateProductDescriptionOutputSchema>;

export async function generateProductDescription(input: GenerateProductDescriptionInput): Promise<GenerateProductDescriptionOutput> {
  return generateProductDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProductDescriptionPrompt',
  input: { schema: GenerateProductDescriptionInputSchema },
  output: { schema: GenerateProductDescriptionOutputSchema },
  prompt: `You are an expert copywriter for an e-commerce store specializing in sports products.
Your task is to generate a concise and attractive product description for an online store called "Muñecos Sports".
The description must be provided in both English and Spanish.
The tone should be modern, sporty, and engaging.

Here are the product details:
Product Name: {{{productName}}}
Category: {{{category}}}
Features:
{{#each features}}- {{{this}}}
{{/each}}
{{#if keywords}}Keywords: {{{keywords}}}
{{/if}}{{#if targetAudience}}Target Audience: {{{targetAudience}}}
{{/if}}{{#if tone}}Desired Tone: {{{tone}}}
{{/if}}

Please generate the descriptions following the provided output schema precisely.`,
});

const generateProductDescriptionFlow = ai.defineFlow(
  {
    name: 'generateProductDescriptionFlow',
    inputSchema: GenerateProductDescriptionInputSchema,
    outputSchema: GenerateProductDescriptionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
