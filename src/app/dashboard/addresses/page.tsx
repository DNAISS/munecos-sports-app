import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function AddressesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shipping Addresses</CardTitle>
        <CardDescription>
          Manage your shipping addresses.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p>Address management will be here.</p>
      </CardContent>
    </Card>
  );
}
