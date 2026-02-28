import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { PackageOpen } from "lucide-react";

export default function DashboardOverviewPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Dashboard Summary</CardTitle>
        <CardDescription>
          Here is a summary of your recent activity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
          <PackageOpen className="w-16 h-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold">No Active Orders</h3>
          <p className="text-muted-foreground mt-2">Your active order status will appear here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
