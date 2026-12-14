import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { defaultCampaigns, type CampaignBanner } from "./campaigns";
import type { StoreKey } from "./storefront";
const allSettings = unstable_cache(
  async () => {
    const { data, error } = await createPublicClient()
      .from("store_settings")
      .select("department,logo_url,banners")
      .abortSignal(AbortSignal.timeout(4000));
    if (error) throw new Error(`매장 설정 조회 실패: ${error.message}`);
    return data;
  },
  ["store-settings"],
  { revalidate: 30, tags: ["store-settings"] },
);
// 로고와 배너는 같은 요청에서 한 번만 조회하고 실패한 결과는 공유 캐시에 남기지 않는다.
const readSettings = cache(async () => {
  try {
    return await allSettings();
  } catch (error) {
    console.error("매장 설정을 불러오지 못해 기본값을 사용합니다.", error);
    return [];
  }
});

function storeLogo(url: string | null | undefined) {
  return !url || url === "/brand/oveon-logo.svg"
    ? "/brand/revie-logo.svg"
    : url;
}
export async function getStoreSettings(store: StoreKey) {
  const row = (await readSettings()).find((row) => row.department === store);
  return {
    logoUrl: storeLogo(row?.logo_url),
    banners:
      Array.isArray(row?.banners) && row.banners.length
        ? (row.banners as unknown as CampaignBanner[])
        : defaultCampaigns(store),
  };
}
export async function getStoreLogos() {
  const rows = await readSettings();
  return Object.fromEntries(
    rows.map((row) => [row.department, storeLogo(row.logo_url)]),
  );
}
