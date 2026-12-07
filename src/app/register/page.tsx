import { db } from "@/prisma/db";
import { redirect } from "next/navigation";
import RegisterForm from "./RegisterForm";
import { createClient } from "@supabase/supabase-js";
import { geocodeAddress } from "@/lib/geo";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function RegisterPage() {
  async function registerProfessional(formData: FormData) {
    "use server";

    try {
      const email = formData.get("email") as string;
      const password = formData.get("password") as string;
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) throw new Error("Please provide a valid email address.");

      let profession = formData.get("profession") as string;
      if (profession === "Other") {
        profession = formData.get("customProfession") as string;
      }

      const flexibleRate = formData.get("flexibleRate") === "on";
      const suburb = formData.get("suburb") as string;
      const city = formData.get("city") as string;

      let coords = null;
      try {
        coords = await geocodeAddress(suburb, city);
      } catch(e) {
        console.log("Geocoding failed silently");
      }

      const file = formData.get("certificate") as File;
      let documentUrl = "https://example.com/cert.pdf"; 

      if (file && file.size > 0) {
        const fileExt = file.name.split('.').pop();
        const safeExt = fileExt ? fileExt.replace(/[^a-zA-Z0-9]/g, '') : 'pdf';
        const fileName = `${crypto.randomUUID()}.${safeExt}`;
        
        const { error } = await supabaseAdmin.storage.from('certificates').upload(fileName, file);
        if (error) throw new Error("Failed to upload certificate.");

        const { data: publicUrlData } = supabaseAdmin.storage.from('certificates').getPublicUrl(fileName);
        documentUrl = publicUrlData.publicUrl;
      }

      const existingUser = await db.orm.public.User.where({ email: email }).first();
      if (existingUser) throw new Error("A user with this email already exists.");

      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true, 
      });

      if (authError) throw new Error(authError.message);
      if (!authData || !authData.user) throw new Error("Failed to create auth user");

      const user = await db.orm.public.User.create({
        email: email,
        authId: authData.user.id,
        role: "PROFESSIONAL",
      });

      await db.orm.public.ProfessionalProfile.create({
        userId: user.id,
        fullName: formData.get("fullName") as string,
        phone: formData.get("phone") as string,
        profession: profession,
        council: formData.get("council") as any,
        registrationNo: formData.get("registrationNo") as string,
        regCategory: formData.get("regCategory") as string,
        documentUrl: documentUrl, 
        qualification: formData.get("qualification") as string,
        yearsExperience: parseInt(formData.get("yearsExperience") as string),
        suburb: suburb,
        city: city,
        hourlyRateZar: parseInt(formData.get("hourlyRateZar") as string),
        flexibleRate: flexibleRate,
        travelRadiusKm: parseInt(formData.get("travelRadiusKm") as string) || 20,
        latitude: coords?.lat || null,
        longitude: coords?.lng || null,
      });

    } catch (error: any) {
      // If ANY error occurs, send the message back to the client form
      throw new Error(error.message || "Failed to register.");
    }

    // Only redirect on success
    redirect("/register-success");
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Join the Network</h1>
          <p className="mt-4 text-lg text-slate-600">Create your professional profile to get matched with locum work.</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8 sm:p-10">
          <RegisterForm action={registerProfessional} />
        </div>
      </div>
    </div>
  );
}