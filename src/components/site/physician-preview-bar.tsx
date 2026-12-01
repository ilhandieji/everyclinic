import Link from "next/link";
import { Eye, LayoutDashboard } from "lucide-react";
import { siteShellClass } from "@/components/layout/site-shell";
import { cn } from "@/lib/utils";

/** Shown to the signed-in physician on public pages: they see what visitors see. */
export function PhysicianPreviewBar({ manageHref = "/manage" }: { manageHref?: string }) {
  return (
    <div className="border-b border-tile/25 bg-tile/10 text-sm">
      <div className={cn(siteShellClass, "flex flex-wrap items-center justify-between gap-2 py-2.5")}>
        <p className="flex items-center gap-2">
          <Eye className="size-4 text-tile" aria-hidden />
          در حال مشاهدهٔ سایت به‌عنوان بازدیدکننده هستید؛ فرم رزرو برای شما غیرفعال است.
        </p>
        <Link href={manageHref} className="inline-flex items-center gap-1.5 font-medium text-tile hover:underline">
          <LayoutDashboard className="size-4" aria-hidden />
          بازگشت به پنل
        </Link>
      </div>
    </div>
  );
}
