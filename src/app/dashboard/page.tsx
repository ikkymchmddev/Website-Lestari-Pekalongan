import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { getAuthenticatedSession } from "@/lib/auth";
import {
  getDemoDashboardData,
  getEducationArticles,
  getProductionBatches,
  getProducts,
  getVillages,
  getWasteBanks,
} from "@/lib/data/queries";
import { DEMO_VILLAGES } from "@/lib/demo-seed";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { AppRole, Order, Profile, WasteDonation } from "@/types/database";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ demoRole?: string }>;
}) {
  const sp = await searchParams;
  const configured = isSupabaseConfigured();

  if (!configured) {
    const [villages, wasteBanks, products, batches, articles, demoExtra] =
      await Promise.all([
        getVillages(),
        getWasteBanks(),
        getProducts({ includeInactive: true }),
        getProductionBatches(),
        getEducationArticles({ includeUnpublished: true }),
        getDemoDashboardData(),
      ]);

    const demoRoleParam =
      sp.demoRole === "admin_kabupaten" ||
      sp.demoRole === "pkk_desa" ||
      sp.demoRole === "warga"
        ? (sp.demoRole as AppRole)
        : "pkk_desa";

    const demoProfile: Profile = {
      id: "demo-user",
      full_name: "Pengguna Demo WLP",
      email: "demo@lestaripekalongan.id",
      phone: "081234567000",
      address: "Kabupaten Pekalongan",
      role: demoRoleParam,
      village_id: demoRoleParam === "pkk_desa" ? DEMO_VILLAGES[0].id : null,
      avatar_url: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      village: demoRoleParam === "pkk_desa" ? DEMO_VILLAGES[0] : null,
    };

    return (
      <DashboardClient
        isDemoMode
        initialDemoRole={demoRoleParam}
        currentProfile={demoProfile}
        villages={villages}
        wasteBanks={wasteBanks}
        initialDonations={demoExtra.donations}
        initialOrders={demoExtra.orders}
        initialProducts={products}
        initialBatches={batches}
        initialArticles={articles}
        initialProfiles={[]}
      />
    );
  }

  // Defense-in-depth: selain proxy.ts, verifikasi sesi langsung di Server Component
  const session = await getAuthenticatedSession();
  if (!session) {
    redirect("/login?next=/dashboard");
  }

  const supabase = await createClient();
  const [villages, wasteBanks, products, batches, articles] = await Promise.all([
    getVillages(),
    getWasteBanks(),
    getProducts({ includeInactive: true }),
    getProductionBatches(),
    getEducationArticles({ includeUnpublished: true }),
  ]);

  let donations: WasteDonation[] = [];
  let orders: Order[] = [];
  let profiles: Profile[] = [];

  if (supabase) {
    const [donRes, ordRes, profRes] = await Promise.all([
      supabase
        .from("waste_donations")
        .select(
          "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, whatsapp_number, pic_name)",
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("orders")
        .select(
          "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, whatsapp_number, pic_name), order_items(*)",
        )
        .order("created_at", { ascending: false }),
      session.profile.role === "admin_kabupaten"
        ? supabase
            .from("profiles")
            .select(
              "id, full_name, email, phone, address, role, village_id, avatar_url, created_at, updated_at, village:villages(id, name, kecamatan, slug)",
            )
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [] }),
    ]);

    donations = (donRes.data ?? []).map((row) => {
      const d = row as unknown as WasteDonation;
      return {
        ...d,
        village: Array.isArray(d.village) ? d.village[0] ?? null : d.village,
        waste_bank: Array.isArray(d.waste_bank)
          ? d.waste_bank[0] ?? null
          : d.waste_bank,
      };
    });

    orders = (ordRes.data ?? []).map((row) => {
      const o = row as unknown as Order;
      return {
        ...o,
        village: Array.isArray(o.village) ? o.village[0] ?? null : o.village,
        waste_bank: Array.isArray(o.waste_bank)
          ? o.waste_bank[0] ?? null
          : o.waste_bank,
      };
    });

    profiles = (profRes.data ?? []).map((row) => {
      const p = row as unknown as Omit<Profile, "village"> & {
        village: Profile["village"] | Array<NonNullable<Profile["village"]>>;
      };
      return {
        ...p,
        village: Array.isArray(p.village) ? p.village[0] ?? null : p.village,
      };
    });
  }

  return (
    <DashboardClient
      isDemoMode={false}
      currentProfile={session.profile}
      villages={villages}
      wasteBanks={wasteBanks}
      initialDonations={donations}
      initialOrders={orders}
      initialProducts={products}
      initialBatches={batches}
      initialArticles={articles}
      initialProfiles={profiles}
    />
  );
}
