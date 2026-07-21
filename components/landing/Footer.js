import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function CTA() {
  return (
    <section className="container py-24">
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-8 py-16 text-center text-white">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-20" />
        <h2 className="relative text-3xl font-bold sm:text-4xl">
          Ready to see your score?
        </h2>
        <p className="relative mx-auto mt-4 max-w-lg text-white/80">
          Takes less than a minute. No sign-up, no real financial data — just
          a demo of what modern credit scoring could look like.
        </p>
        <Button
          size="lg"
          variant="secondary"
          asChild
          className="relative mt-8 bg-white text-indigo-700 hover:bg-white/90"
        >
          <Link href="/dashboard/credit-assessment">
            Start Assessment <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="container flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} Inivest. Educational prototype only.</p>
        <p className="max-w-md text-center sm:text-right">
          Not a regulated financial institution. All data and users are synthetic.
        </p>
      </div>
    </footer>
  );
}
