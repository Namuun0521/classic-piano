// import { NextRequest, NextResponse } from "next/server";
// import { createClient } from "@supabase/supabase-js";

// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL!,
//   process.env.SUPABASE_SERVICE_ROLE_KEY!,
// );

// // GET /api/orders — бүх захиалга авах (admin-д зориулсан)
// export async function GET(req: NextRequest) {
//   const adminKey = req.headers.get("x-admin-key");
//   if (adminKey !== process.env.ADMIN_SECRET_KEY) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   const { data, error } = await supabase
//     .from("orders")
//     .select("*")
//     .order("created_at", { ascending: false });

//   if (error)
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   return NextResponse.json(data);
// }

// // POST /api/orders — шинэ захиалга нэмэх
// export async function POST(req: NextRequest) {
//   const body = await req.json();

//   const { data, error } = await supabase
//     .from("orders")
//     .insert([
//       {
//         order_id: body.id,
//         cust_name: body.name,
//         cust_phone: body.phone,
//         book_lang: body.lang,
//         book_format: body.format,
//         address: body.address,
//         email: body.email,
//       },
//     ])
//     .select()
//     .single();

//   if (error)
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   return NextResponse.json(data);
// }

// // DELETE /api/orders?id=xxx — захиалга устгах
// export async function DELETE(req: NextRequest) {
//   const adminKey = req.headers.get("x-admin-key");
//   if (adminKey !== process.env.ADMIN_SECRET_KEY) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   const id = req.nextUrl.searchParams.get("id");
//   if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

//   const { error } = await supabase.from("orders").delete().eq("order_id", id);
//   if (error)
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   return NextResponse.json({ success: true });
// }
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

// GET /api/orders — бүх захиалга авах (admin-д зориулсан)
export async function GET(_req: NextRequest) {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST /api/orders — шинэ захиалга нэмэх
export async function POST(req: NextRequest) {
  const body = await req.json();

  const { data, error } = await supabase
    .from("orders")
    .insert([
      {
        order_id: body.id,
        cust_name: body.name,
        cust_phone: body.phone,
        book_lang: body.lang,
        book_format: body.format,
        address: body.address,
        email: body.email,
      },
    ])
    .select()
    .single();

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// DELETE /api/orders?id=xxx — захиалга устгах
export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const { error } = await supabase.from("orders").delete().eq("order_id", id);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
