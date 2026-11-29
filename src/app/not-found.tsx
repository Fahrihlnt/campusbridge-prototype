import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { EmptyStateFigure } from "@/components/ui/Shapes";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#FFDAD6] p-4 sm:p-8 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-[36px] bg-white p-8 sm:p-12 text-center space-y-5">
        <div className="flex justify-center">
          <Link href="/">
            <BrandLogo size={30} />
          </Link>
        </div>
        <EmptyStateFigure variant="half-circle" />
        <h1 className="font-display text-4xl font-semibold text-[#383030]">
          This page isn&apos;t on the bridge
        </h1>
        <p className="text-[16px] text-[#707070] max-w-md mx-auto leading-relaxed">
          Head back to Raka&apos;s dashboard or explore all 12 curated
          opportunities.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-full bg-[#70A2E1] hover:bg-[#3658D3] text-white px-6 py-3 text-sm font-medium transition-colors"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/"
            className="rounded-full bg-[#F6F0E5] hover:bg-[#EAE1D2] text-[#383030] px-6 py-3 text-sm font-medium transition-colors"
          >
            Landing page
          </Link>
        </div>
      </div>
    </main>
  );
}
