import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { getCategories } from "@/lib/mock-data";
import { useLanguage } from "@/hooks/use-language";

export default function AdminCategoriesPage() {
  const categories = getCategories();
  const { locale } = useLanguage();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Product Categories</CardTitle>
        <CardDescription>
          Manage your product categories here.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((category) => (
            <div key={category.id} className="p-4 border rounded-lg text-center font-medium bg-muted">
              {category.name[locale]}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
