import { db } from "@/prisma/db";
import { redirect } from "next/navigation";
import ProviderForm from "./ProviderForm";
import { createClient } from "@supabase/supabase-js";
import { geocodeAddress } from "@/lib/geo";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function RegisterProviderPage() {
  async function registerProvider(formData: FormData) {
    "use server";

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const suburb = formData.get("suburb") as string;
    const city = formData.get("city") as string;

    // 1. Geocode the practice location
    const coords = await geocodeAddress(suburb, city);

    // 2. Create the Auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) throw new Error("Failed to create login: " + authError.message);

    // 3. Create Prisma Database Records
    const user = await db.orm.public.User.create({
      email: email,
      authId: authData.user.id,
      role: "PROVIDER",
    });

    await db.orm.public.ProviderProfile.create({
      userId: user.id,
      practiceName: formData.get("practiceName") as string,
      practiceType: "Private Practice",
      contactName: formData.get("contactName") as string,
      contactRole: formData.get("contactRole") as string,
      phone: formData.get("phone") as string,
      suburb: suburb,
      city: city,
      latitude: coords?.lat || null,
      longitude: coords?.lng || null,
    });

        redirect("/register-provider-success");
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Register Your Practice</h1>
          <p className="mt-4 text-lg text-slate-600">Create an account to book healthcare professionals.</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8 sm:p-10">
          <ProviderForm action={registerProvider} />
        </div>
      </div>
    </div>
  );
}