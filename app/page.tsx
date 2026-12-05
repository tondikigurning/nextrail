import Link from "next/link";
import { Suspense } from "react";
import { Layers3, ShieldCheck, Sparkles } from "lucide-react";
import { LandingLinks } from "@/modules/auth/server";
const features = [
  {
    icon: Layers3,
    title: "A clear foundation",
    description: "Follow a consistent path from UI to database.",
  },
  {
    icon: ShieldCheck,
    title: "Ready for real users",
    description: "Start with authentication and ownership built in.",
  },
  {
    icon: Sparkles,
    title: "Built for agents",
    description: "Give your tools conventions they can follow.",
  },
];
export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="font-semibold tracking-tight">
          nextrail
        </Link>
        <Suspense fallback={null}>
          <LandingLinks placement="header" />
        </Suspense>
      </header>
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-24 sm:pt-32">
        <p className="text-muted-foreground mb-5 text-sm font-medium">
          A thoughtful starting point for your next idea
        </p>
        <h1 className="max-w-3xl text-5xl font-semibold tracking-tight sm:text-7xl">
          Build the product. We set the trail.
        </h1>
        <p className="text-muted-foreground mt-6 max-w-xl text-lg leading-8">
          An agent-native fullstack starter with authentication, a clear
          architecture, and the essentials already connected.
        </p>
        <Suspense fallback={null}>
          <LandingLinks placement="cta" />
        </Suspense>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 border-t px-6 py-12 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="space-y-3">
            <Icon className="size-5" />
            <h2 className="font-semibold">{title}</h2>
            <p className="text-muted-foreground text-sm leading-6">
              {description}
            </p>
          </div>
        ))}
      </section>
    </main>
  );
}
