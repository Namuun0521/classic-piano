import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

// GET /api/orders/mine?phone=99001234
export async function GET(req: NextRequest) {
  const phone = req.nextUrl.searchParams.get("phone");
  if (!phone) return NextResponse.json([]);

  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("cust_phone", phone)
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json([]);
  return NextResponse.json(
    (data || []).map((o: Record<string, unknown>) => ({
      id: o.order_id,
      lang: o.book_lang,
      format: o.book_format,
      name: o.cust_name,
      phone: o.cust_phone,
      address: o.address,
      email: o.email,
      date: new Date(o.created_at as string).toLocaleDateString("mn-MN"),
    })),
  );
}
