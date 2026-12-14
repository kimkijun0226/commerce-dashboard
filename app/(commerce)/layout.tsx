import { Suspense } from "react";
import { getStoreLogos } from "@/lib/catalog/settings";
import { StorefrontTheme } from "@/components/commerce/layout/StorefrontTheme";
import { LayoutHeader } from "@/components/commerce/layout/LayoutHeader";
import { LayoutFooter } from "@/components/commerce/layout/LayoutFooter";
import { CartInitializer } from "@/components/commerce/layout/CartInitializer";
import { Toaster as HotToaster } from "react-hot-toast";
import { Toaster } from "sonner";

async function StoreHeader() {
  return <LayoutHeader logos={await getStoreLogos()} />;
}

export default function CommerceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StorefrontTheme>
      <CartInitializer />
      <Suspense fallback={<LayoutHeader />}>
        <StoreHeader />
      </Suspense>
      <main className="flex-1 pt-[60px]">{children}</main>
      <LayoutFooter />
      {/* 기존 sonner와 별도로, 새 Retry/Diff UI에서 쓰는 react-hot-toast도 함께 노출합니다. */}
      <HotToaster position="top-center" />
      <Toaster richColors position="top-center" closeButton />
    </StorefrontTheme>
  );
}
