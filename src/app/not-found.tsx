import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TileStar } from "@/branding/tile-star";
import { Button } from "@/components/ui/button";

/** An empty doorway: the page the visitor wanted is not behind this arch. */
export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-7 px-5 py-20 text-center">
      <div className="relative grid h-60 w-44 place-items-center arch border-[5px] border-b-0 border-primary/25 bg-secondary">
        <span className="font-display text-7xl font-semibold text-primary">۴۰۴</span>
        <TileStar className="absolute -top-3 size-7 text-tile" filled />
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="text-title">این در به جایی باز نمی‌شود</h1>
        <p className="text-lg text-muted-foreground">صفحه‌ای که دنبالش بودید پیدا نشد یا جابه‌جا شده است.</p>
      </div>
      <Button asChild size="lg">
        <Link href="/">
          بازگشت به صفحهٔ اصلی
          <ArrowLeft aria-hidden />
        </Link>
      </Button>
    </div>
  );
}
