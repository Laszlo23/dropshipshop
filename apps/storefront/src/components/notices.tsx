import { Badge } from "@/components/ui/badge";

export function ShippingNotice() {
  return (
    <div className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
      We offer international shipping where legally permitted. Customs, duties, and
      import restrictions vary by destination.
    </div>
  );
}

export function DiscretePackagingBadge() {
  return (
    <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
      Discrete packaging
    </Badge>
  );
}
