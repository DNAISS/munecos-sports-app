import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ShoppingCart } from "lucide-react";

export default function AdminOrdersPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Customer Orders</CardTitle>
        <CardDescription>
          View and manage all customer orders.
        </CardDescription>
      </CardHeader>
      <CardContent>
         <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
          <ShoppingCart className="w-16 h-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold">No Incoming Orders</h3>
          <p className="text-muted-foreground mt-2">New orders from customers will appear here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
