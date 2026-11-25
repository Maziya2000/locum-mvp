"use server";

import { db } from "@/prisma/db";

export async function getRoleAndRedirect(email: string) {
  try {
    // 1. Look up the user in our Prisma database
    const user = await db.orm.public.User
      .where({ email: email })
      .first();

    // 2. If the user doesn't exist in the database yet, create them as a PROFESSIONAL
    if (!user) {
      await db.orm.public.User.create({
        email: email,
        authId: crypto.randomUUID(), // Temporary ID
        role: "PROFESSIONAL",
      });
      return "/professional/dashboard"; // Send new professionals to their dashboard
    }

    // 3. Route based on their specific Role
    if (user.role === "ADMIN") return "/admin";
    if (user.role === "PROFESSIONAL") return "/professional/dashboard"; // We will build this next
    if (user.role === "PROVIDER") return "/provider/dashboard"; // We will build this next

    return "/"; // Fallback
  } catch (error) {
    console.error("Error fetching user role:", error);
    return "/";
  }
}