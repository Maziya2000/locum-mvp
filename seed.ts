import "dotenv/config";
import { db } from "./src/prisma/db";

async function main() {
  const practiceEmail = "practice@test.com";

  // 1. Check if the user already exists in Prisma
  let user = await db.orm.public.User.where({ email: practiceEmail }).first();

  if (!user) {
    // Create the User if they don't exist
    user = await db.orm.public.User.create({
      email: practiceEmail,
      authId: crypto.randomUUID(),
      role: "PROVIDER",
    });
    console.log("Created Prisma User for practice@test.com");
  }

  // 2. Check if the Provider Profile exists
  let providerProfile = await db.orm.public.ProviderProfile
    .where({ userId: user.id })
    .first();

  if (!providerProfile) {
    providerProfile = await db.orm.public.ProviderProfile.create({
      userId: user.id,
      practiceName: "Rosebank Rehab Centre",
      practiceType: "Private Practice",
      contactName: "Riaan van Wyk",
      contactRole: "Owner",
      phone: "082 123 4567",
      suburb: "Rosebank",
      city: "Johannesburg",
    });
    console.log("Created Provider Profile for Rosebank Rehab Centre");
  }

  // 3. Let's create a dummy booking for Thandeka so the dashboard isn't empty
  const thandeka = await db.orm.public.ProfessionalProfile
    .where({ fullName: "Thandeka Mokoena" })
    .first();

  if (thandeka) {
    await db.orm.public.Booking.create({
      professionalId: thandeka.id,
      providerId: providerProfile.id,
      date: "2026-12-15", // Using string format for Prisma 8
      timeSlot: "FULL_DAY",
      status: "REQUESTED",
      notes: "We need cover for a staff member on leave.",
    });
    console.log("Created a test booking for Thandeka from Rosebank Rehab Centre!");
  } else {
    console.log("Could not find Thandeka to create a booking.");
  }

  console.log("Seed complete! You can now log in as practice@test.com");
}

main().catch(console.error);