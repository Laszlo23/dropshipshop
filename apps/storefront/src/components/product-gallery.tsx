"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

export function ProductGallery({
  title,
  images
}: {
  title: string;
  images: string[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = useMemo(() => images[activeIndex] ?? images[0], [activeIndex, images]);

  if (!images.length) {
    return <div className="aspect-square rounded-lg border bg-muted" />;
  }

  return (
    <div className="space-y-3">
      <div className="aspect-square overflow-hidden rounded-lg border bg-muted">
        <Image src={active} alt={title} width={800} height={800} className="h-full w-full object-cover" />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {images.map((image, index) => (
          <button
            key={image}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="aspect-square overflow-hidden rounded border bg-muted"
          >
            <Image
              src={image}
              alt={`${title} ${index + 1}`}
              width={200}
              height={200}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
