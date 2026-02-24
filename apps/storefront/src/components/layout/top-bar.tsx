import { Globe, Mail, ShieldCheck } from "lucide-react";
import { theme } from "@/lib/theme";

export function TopBar() {
  return (
    <div className="border-b border-white/10 bg-[#0f0918]/95">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Globe className="h-3.5 w-3.5" />
          <span>International shipping where legally permitted</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Discrete packaging on every order</span>
        </div>
        <a href={`mailto:${theme.brand.supportEmail}`} className="inline-flex items-center gap-2 hover:text-foreground">
          <Mail className="h-3.5 w-3.5" />
          <span>{theme.brand.supportEmail}</span>
        </a>
      </div>
    </div>
  );
}
