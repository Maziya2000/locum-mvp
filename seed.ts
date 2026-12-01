import "dotenv/config";
import { db } from "./src/prisma/db";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function createUser(email: string, role: "ADMIN" | "PROVIDER" | "PROFESSIONAL", password = "Password123!") {
  try {
    await supabaseAdmin.auth.admin.createUser({ email, password, email_confirm: true });
  } catch (e) {
    // Ignore if auth user exists
  }

  const existing = await db.orm.public.User.where({ email }).first();
  
  if (!existing) {
    const user = await db.orm.public.User.create({
      email,
      authId: crypto.randomUUID(),
      role: role,
    });
    console.log(`Created Prisma user for ${email} as ${role}`);
    return user;
  } else {
    // Force update the role if it's wrong
    await db.orm.public.User.where({ id: existing.id }).update({ role: role });
    console.log(`Updated existing user ${email} to role: ${role}`);
    return existing;
  }
}

async function main() {
  await createUser("admin@locum.com", "ADMIN");
  
  const providerUser = await createUser("practice@test.com", "PROVIDER");
  const existingProvider = await db.orm.public.ProviderProfile.where({ userId: providerUser.id }).first();
  
  if (!existingProvider) {
    await db.orm.public.ProviderProfile.create({
      userId: providerUser.id,
      practiceName: "Rosebank Rehab Centre",
      practiceType: "Private Practice",
      contactName: "Riaan van Wyk",
      contactRole: "Owner",
      phone: "082 123 4567",
      suburb: "Rosebank",
      city: "Johannesburg",
    });
    console.log("Created Provider Profile for practice@test.com");
  }

  console.log("Seed complete.");
}

main().catch(console.error);