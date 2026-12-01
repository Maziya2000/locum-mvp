import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { db } from "@/prisma/db";
import NavbarClient from "./NavbarClient";

export default async function Navbar() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll(); }, setAll() {} } }
  );

  const { data: { user } } = await supabase.auth.getUser();
  let role = null;

  if (user && user.email) {
    const dbUser = await db.orm.public.User.where({ email: user.email }).first();
    role = dbUser?.role || null;
  }

  return <NavbarClient user={!!user} role={role} />;
}