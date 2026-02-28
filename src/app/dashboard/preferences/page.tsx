'use client';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import LanguageSwitcher from "@/components/language-switcher";
import { useLanguage } from "@/hooks/use-language";
import { Label } from "@/components/ui/label";

export default function PreferencesPage() {
  const { t } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('dashboard.preferences.title')}</CardTitle>
        <CardDescription>{t('dashboard.preferences.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
                <Label htmlFor="language-switcher" className="text-base">{t('dashboard.preferences.language')}</Label>
                <LanguageSwitcher />
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
