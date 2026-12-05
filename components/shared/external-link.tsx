import type { ReactNode } from "react";
import { httpUrlSchema } from "@/lib/utils/http-url.util";

interface ExternalLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

export function ExternalLink({ href, children, className }: ExternalLinkProps) {
  const url = httpUrlSchema.safeParse(href);
  if (!url.success) return null;

  return (
    <a href={url.data} rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
