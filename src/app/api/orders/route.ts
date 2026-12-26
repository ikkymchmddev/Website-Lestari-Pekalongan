import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth";
import { DEMO_ORDERS, DEMO_PRODUCTS, DEMO_VILLAGES, DEMO_WASTE_BANKS } from "@/lib/demo-seed";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { buildWhatsappOrderUrl, generateOrderCode } from "@/lib/utils";
import { createOrderSchema } from "@/lib/validators";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ mode: "demo", data: DEMO_ORDERS });
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("orders")
    .select(
      "*, village:villages(id, name, kecamatan, slug), waste_bank:waste_banks(id, name, whatsapp_number, pic_name), order_items(*)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ mode: "supabase", data: data ?? [] });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pesanan tidak valid." },
      { status: 400 },
    );
  }

  const orderCode = generateOrderCode();

  // Mode Demo: hitung harga otoritatif dari DEMO_PRODUCTS
  if (!isSupabaseConfigured()) {
    const village = DEMO_VILLAGES.find((v) => v.id === parsed.data.village_id);
    const wasteBank = DEMO_WASTE_BANKS.find(
      (wb) => wb.village_id === parsed.data.village_id,
    );
    if (!village || !wasteBank) {
      return NextResponse.json(
        { error: "Desa atau Bank Sampah tidak ditemukan." },
        { status: 404 },
      );
    }

    const lineItems = [];
    let totalAmount = 0;

    for (const item of parsed.data.items) {
      const prod = DEMO_PRODUCTS.find(
        (p) => p.id === item.product_id && p.village_id === village.id && p.is_active,
      );
      if (!prod) {
        return NextResponse.json(
          { error: "Ada produk yang tidak tersedia pada desa tersebut." },
          { status: 400 },
        );
      }
      if (item.quantity > prod.stock) {
        return NextResponse.json(
          { error: `Stok "${prod.name}" hanya tersisa ${prod.stock} ${prod.unit}.` },
          { status: 400 },
        );
      }
      const subtotal = prod.price_idr * item.quantity;
      totalAmount += subtotal;
      lineItems.push({
        product: prod,
        quantity: item.quantity,
        subtotal,
      });
    }

    const whatsappUrl = buildWhatsappOrderUrl({
      whatsappNumber: wasteBank.whatsapp_number,
      wasteBankName: wasteBank.name,
      villageName: village.name,
      orderCode,
      buyerName: parsed.data.buyer_name,
      buyerPhone: parsed.data.buyer_phone,
      buyerAddress: parsed.data.buyer_address,
      notes: parsed.data.notes,
      totalAmountIdr: totalAmount,
      items: lineItems.map((li) => ({
        name: li.product.name,
        quantity: li.quantity,
        unit: li.product.unit,
        unitPriceIdr: li.product.price_idr,
        batchCode: li.product.production_batch?.batch_code ?? null,
      })),
    });

    return NextResponse.json(
      {
        mode: "demo",
        data: {
          id: `demo-order-${Date.now()}`,
          order_code: orderCode,
          buyer_name: parsed.data.buyer_name,
          buyer_phone: parsed.data.buyer_phone,
          buyer_address: parsed.data.buyer_address,
          village_id: village.id,
          waste_bank_id: wasteBank.id,
          total_amount_idr: totalAmount,
          notes: parsed.data.notes ?? null,
          status: "menunggu_konfirmasi",
          whatsapp_url: whatsappUrl,
          created_at: new Date().toISOString(),
          village,
          waste_bank: wasteBank,
          order_items: lineItems.map((li, i) => ({
            id: `demo-oi-${i}`,
            order_id: `demo-order-${Date.now()}`,
            product_id: li.product.id,
            product_name_snapshot: li.product.name,
            batch_code_snapshot: li.product.production_batch?.batch_code ?? null,
            unit_price_idr: li.product.price_idr,
            quantity: li.quantity,
            subtotal_idr: li.subtotal,
            created_at: new Date().toISOString(),
          })),
        },
      },
      { status: 201 },
    );
  }

  // Mode Supabase: selalu hitung ulang harga & validasi stok di server
  const session = await getAuthenticatedSession();
  const userClient = await createClient();
  const adminClient = createAdminClient();
  const db = adminClient ?? userClient;

  if (!db) {
    return NextResponse.json({ error: "Koneksi Supabase gagal." }, { status: 500 });
  }
  if (!session && !adminClient) {
    return NextResponse.json(
      {
        error:
          "Checkout tamu memerlukan SUPABASE_SERVICE_ROLE_KEY di server, atau silakan login terlebih dahulu.",
      },
      { status: 401 },
    );
  }

  const [{ data: village }, { data: wasteBank }] = await Promise.all([
    db.from("villages").select("id, name").eq("id", parsed.data.village_id).single(),
    db
      .from("waste_banks")
      .select("id, name, whatsapp_number")
      .eq("village_id", parsed.data.village_id)
      .single(),
  ]);

  if (!village || !wasteBank) {
    return NextResponse.json(
      { error: "Desa atau Bank Sampah tujuan tidak ditemukan." },
      { status: 404 },
    );
  }

  const productIds = parsed.data.items.map((i) => i.product_id);
  const { data: productsData, error: prodErr } = await db
    .from("products")
    .select(
      "id, name, price_idr, stock, unit, village_id, is_active, production_batch:production_batches(batch_code)",
    )
    .in("id", productIds);

  if (prodErr || !productsData || productsData.length !== productIds.length) {
    return NextResponse.json(
      { error: "Sebagian produk tidak ditemukan atau sudah tidak aktif." },
      { status: 400 },
    );
  }

  const lineItems: Array<{
    productId: string;
    name: string;
    unit: string;
    unitPriceIdr: number;
    quantity: number;
    subtotalIdr: number;
    batchCode: string | null;
    remainingStock: number;
  }> = [];

  let totalAmount = 0;

  for (const requested of parsed.data.items) {
    const product = productsData.find((p) => p.id === requested.product_id);
    if (!product || !product.is_active || product.village_id !== village.id) {
      return NextResponse.json(
        { error: "Produk tidak valid untuk Bank Sampah desa ini." },
        { status: 400 },
      );
    }
    if (requested.quantity > product.stock) {
      return NextResponse.json(
        { error: `Stok "${product.name}" tidak mencukupi (sisa ${product.stock}).` },
        { status: 400 },
      );
    }

    const batchRel = Array.isArray(product.production_batch)
      ? product.production_batch[0]
      : product.production_batch;
    const subtotal = Number(product.price_idr) * requested.quantity;
    totalAmount += subtotal;

    lineItems.push({
      productId: product.id,
      name: product.name,
      unit: product.unit,
      unitPriceIdr: Number(product.price_idr),
      quantity: requested.quantity,
      subtotalIdr: subtotal,
      batchCode: batchRel?.batch_code ?? null,
      remainingStock: Number(product.stock) - requested.quantity,
    });
  }

  const whatsappUrl = buildWhatsappOrderUrl({
    whatsappNumber: wasteBank.whatsapp_number,
    wasteBankName: wasteBank.name,
    villageName: village.name,
    orderCode,
    buyerName: parsed.data.buyer_name,
    buyerPhone: parsed.data.buyer_phone,
    buyerAddress: parsed.data.buyer_address,
    notes: parsed.data.notes,
    totalAmountIdr: totalAmount,
    items: lineItems.map((li) => ({
      name: li.name,
      quantity: li.quantity,
      unit: li.unit,
      unitPriceIdr: li.unitPriceIdr,
      batchCode: li.batchCode,
    })),
  });

  const { data: order, error: orderErr } = await db
    .from("orders")
    .insert({
      order_code: orderCode,
      buyer_id: session?.userId ?? null,
      buyer_name: parsed.data.buyer_name,
      buyer_phone: parsed.data.buyer_phone,
      buyer_address: parsed.data.buyer_address,
      village_id: village.id,
      waste_bank_id: wasteBank.id,
      total_amount_idr: totalAmount,
      notes: parsed.data.notes ?? null,
      status: "menunggu_konfirmasi",
      whatsapp_url: whatsappUrl,
    })
    .select("*")
    .single();

  if (orderErr || !order) {
    return NextResponse.json(
      { error: orderErr?.message ?? "Gagal menyimpan pesanan." },
      { status: 400 },
    );
  }

  const { error: itemsErr } = await db.from("order_items").insert(
    lineItems.map((li) => ({
      order_id: order.id,
      product_id: li.productId,
      product_name_snapshot: li.name,
      batch_code_snapshot: li.batchCode,
      unit_price_idr: li.unitPriceIdr,
      quantity: li.quantity,
      subtotal_idr: li.subtotalIdr,
    })),
  );

  if (itemsErr) {
    await db.from("orders").delete().eq("id", order.id);
    return NextResponse.json({ error: itemsErr.message }, { status: 400 });
  }

  // Kurangi stok produk saat pesanan dibuat (jika admin client tersedia)
  if (adminClient) {
    await Promise.all(
      lineItems.map((li) =>
        adminClient
          .from("products")
          .update({ stock: li.remainingStock })
          .eq("id", li.productId),
      ),
    );
  }

  return NextResponse.json(
    {
      mode: "supabase",
      data: {
        ...order,
        village,
        waste_bank: wasteBank,
        order_items: lineItems.map((li) => ({
          product_id: li.productId,
          product_name_snapshot: li.name,
          batch_code_snapshot: li.batchCode,
          unit_price_idr: li.unitPriceIdr,
          quantity: li.quantity,
          subtotal_idr: li.subtotalIdr,
        })),
      },
    },
    { status: 201 },
  );
}
