import { Suspense, type ReactNode } from "react";
import { ManageSidebar, ManageTabBar } from "./_components/manage-nav";

/** Panel frame: sidebar on desktop, tab bar on phones. Each page still guards access itself. */
export default function ManageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[96rem] flex-1 gap-2 lg:px-6">
      {/* The nav reads the URL, which is only known at request time. */}
      <Suspense fallback={<div className="hidden w-64 shrink-0 lg:block" />}>
        <ManageSidebar />
      </Suspense>
      <div className="min-w-0 flex-1 pb-28 lg:pb-12">{children}</div>
      <Suspense fallback={null}>
        <ManageTabBar />
      </Suspense>
    </div>
  );
}
