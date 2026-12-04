import Image from "next/image";
import { CardSurface } from "./card-surface";
import type { ReactNode } from "react";

/** Storefront adaptation of the supplied cover-image profile card. */
export function ImageCard({
  image,
  alt,
  children,
  className = "",
  sizes = "(max-width:640px) 90vw, (max-width:1024px) 45vw, 30vw",
}: {
  image: string;
  alt: string;
  children: ReactNode;
  className?: string;
  sizes?: string;
}) {
  return (
    <CardSurface className={`image-card ${className}`}>
      <div className="image-card-cover">
        <Image src={image} alt={alt} fill sizes={sizes} />
      </div>
      <div className="image-card-fade" aria-hidden="true" />
      {children}
    </CardSurface>
  );
}
