import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getSession } from "../server";

interface LandingLinksProps {
  placement: "header" | "cta";
}

export async function LandingLinks({ placement }: LandingLinksProps) {
  const session = await getSession();
  const header = placement === "header";
  return (
    <nav
      className={header ? "flex items-center gap-4 text-sm" : "mt-8 flex gap-3"}
    >
      {session?.user ? (
        <Link
          href="/dashboard"
          className={buttonVariants(header ? {} : { size: "lg" })}
        >
          Dashboard
        </Link>
      ) : (
        <>
          {header && <Link href="/sign-in">Sign in</Link>}
          <Link
            href="/sign-up"
            className={buttonVariants(header ? {} : { size: "lg" })}
          >
            Get started {!header && <ArrowRight />}
          </Link>
          {!header && (
            <Link
              href="/sign-in"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Sign in
            </Link>
          )}
        </>
      )}
    </nav>
  );
}
