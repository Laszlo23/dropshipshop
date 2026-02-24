"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { botRegex } from "@/lib/seo/bots";

const AGE_GATE_KEY = "dropshipshop_age_verified";
const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30;

export function AgeGateModal() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const userAgent = navigator.userAgent;
    if (botRegex.test(userAgent)) {
      return;
    }
    const accepted = localStorage.getItem(AGE_GATE_KEY);
    if (!accepted) {
      setOpen(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(AGE_GATE_KEY, "true");
    document.cookie = `age_verified=true; path=/; max-age=${THIRTY_DAYS_SECONDS}`;
    setOpen(false);
  };

  return (
    <Dialog open={open}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Age confirmation required</DialogTitle>
          <DialogDescription>
            You must be 18+ (or legal age in your jurisdiction) to enter this shop.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => router.push("https://www.google.com")}>
            Exit
          </Button>
          <Button onClick={accept}>I am of legal age</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
