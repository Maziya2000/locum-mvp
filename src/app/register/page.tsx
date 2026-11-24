import { db } from "@/prisma/db";
import { redirect } from "next/navigation";
import RegisterForm from "./RegisterForm";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase Admin Client to handle the file upload
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export default async function RegisterPage() {
  async function registerProfessional(formData: FormData) {
    "use server";

    const email = formData.get("email") as string;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) throw new Error("Please provide a valid email address.");

    let profession = formData.get("profession") as string;
    if (profession === "Other") {
      profession = formData.get("customProfession") as string;
    }

    const flexibleRate = formData.get("flexibleRate") === "on";

    // --- Handle the File Upload to Supabase ---
    const file = formData.get("certificate") as File;
    let documentUrl = "https://example.com/cert.pdf"; // Fallback

    if (file && file.size > 0) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      
      // Upload the file to the 'certificates' bucket
      const { error } = await supabaseAdmin.storage
        .from('certificates')
        .upload(fileName, file);

      if (error) {
        console.error("Upload Error:", error);
        throw new Error("Failed to upload certificate. Please try again.");
      }

      // Get the public URL of the uploaded file
      const { data: publicUrlData } = supabaseAdmin.storage
        .from('certificates')
        .getPublicUrl(fileName);
        
      documentUrl = publicUrlData.publicUrl;
    }
    // ------------------------------------------

    const user = await db.orm.public.User.create({
      email: email,
      authId: crypto.randomUUID(),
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
      documentUrl: documentUrl, // <-- The real Supabase URL is saved here!
      qualification: formData.get("qualification") as string,
      yearsExperience: parseInt(formData.get("yearsExperience") as string),
      suburb: formData.get("suburb") as string,
      city: formData.get("city") as string,
      hourlyRateZar: parseInt(formData.get("hourlyRateZar") as string),
      flexibleRate: flexibleRate,
    });

    // FIX: Redirect to the new success page with the green tick!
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