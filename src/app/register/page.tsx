import { db } from "@/prisma/db";
import { redirect } from "next/navigation";
import RegisterForm from "./RegisterForm";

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
      documentUrl: "https://example.com/cert.pdf",
      qualification: formData.get("qualification") as string,
      yearsExperience: parseInt(formData.get("yearsExperience") as string),
      suburb: formData.get("suburb") as string,
      city: formData.get("city") as string,
      hourlyRateZar: parseInt(formData.get("hourlyRateZar") as string),
      flexibleRate: flexibleRate,
    });

    redirect("/admin");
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