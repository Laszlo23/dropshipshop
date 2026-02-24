import { CheckCircle2, Lock, PackageCheck, RotateCcw, Truck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProductBenefits() {
  const benefits = [
    "Body-safe and quality-screened materials",
    "Quiet performance for private moments",
    "Thoughtfully designed for comfort",
    "Premium finish and easy care"
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Why you'll love it</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {benefits.map((item) => (
          <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <span>{item}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function ProductSpecs({ sku }: { sku?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Specifications</CardTitle>
      </CardHeader>
      <CardContent>
        <table className="w-full text-sm">
          <tbody className="divide-y divide-white/10">
            <tr>
              <td className="py-2 text-muted-foreground">SKU</td>
              <td className="py-2 text-right">{sku ?? "TBD"}</td>
            </tr>
            <tr>
              <td className="py-2 text-muted-foreground">Material</td>
              <td className="py-2 text-right">Premium silicone (placeholder)</td>
            </tr>
            <tr>
              <td className="py-2 text-muted-foreground">Waterproof</td>
              <td className="py-2 text-right">Yes (placeholder)</td>
            </tr>
            <tr>
              <td className="py-2 text-muted-foreground">Noise level</td>
              <td className="py-2 text-right">Quiet mode (placeholder)</td>
            </tr>
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

export function ShippingReturnsBlock() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Shipping & returns</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p className="inline-flex items-center gap-2">
          <PackageCheck className="h-4 w-4 text-primary" /> Discrete packaging on every order
        </p>
        <p className="inline-flex items-center gap-2">
          <Truck className="h-4 w-4 text-primary" /> Fast shipping options where available
        </p>
        <p className="inline-flex items-center gap-2">
          <RotateCcw className="h-4 w-4 text-primary" /> Returns accepted for eligible unopened items
        </p>
        <p className="inline-flex items-center gap-2">
          <Lock className="h-4 w-4 text-primary" /> Secure payment with encrypted checkout
        </p>
      </CardContent>
    </Card>
  );
}
