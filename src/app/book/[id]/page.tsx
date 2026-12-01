import { db } from "@/prisma/db";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { sendNewBookingEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  
  const professional = await db.orm.public.ProfessionalProfile
    .where({ id: resolvedParams.id })
    .first();

  if (!professional) notFound(); 

  const availability = await db.orm.public.Availability.where({ professionalId: professional.id }).all() as any;

  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll(); }, setAll() {} } }
  );

  const { data: { user } } = await supabase.auth.getUser();
  let providerProfile = null;

  if (user && user.email) {
    const dbUser = await db.orm.public.User.where({ email: user.email }).first();
    if (dbUser) {
      providerProfile = await db.orm.public.ProviderProfile.where({ userId: dbUser.id }).first();
    }
  }

  async function createBooking(formData: FormData) {
    "use server";

    const practiceName = formData.get("practiceName") as string;
    const contactName = formData.get("contactName") as string;
    const phone = formData.get("phone") as string;
    const date = formData.get("date") as string;
    const timeSlot = formData.get("timeSlot") as "AM" | "PM" | "FULL_DAY";

    let finalProviderId = providerProfile?.id;

    if (!finalProviderId) {
      const providerUser = await db.orm.public.User.create({
        email: `guest-${crypto.randomUUID()}@example.com`,
        authId: crypto.randomUUID(),
        role: "PROVIDER",
      });

      const newProfile = await db.orm.public.ProviderProfile.create({
        userId: providerUser.id,
        practiceName,
        practiceType: "Private Practice",
        contactName,
        contactRole: "Owner",
        phone,
        suburb: "N/A",
        city: "N/A",
      });
      finalProviderId = newProfile.id;
    }

    await db.orm.public.Booking.create({
      professionalId: professional!.id,
      providerId: finalProviderId,
      date: date,
      timeSlot: timeSlot,
      status: "REQUESTED",
      notes: "Please contact me to confirm details.",
    });

    // --- FIXED EMAIL LOGIC ---
    console.log("--- STARTING EMAIL PROCESS ---");
    const profUser = await db.orm.public.User.where({ id: professional!.userId }).first();
    
    if (profUser && profUser.email) {
      console.log("Sending email to Professional:", profUser.email);
      await sendNewBookingEmail(profUser.email, professional!.fullName, practiceName, `${date} (${timeSlot})`);
      console.log("--- EMAIL SENT ---");
    } else {
      console.log("ERROR: Could not find professional's email.");
    }

    redirect("/booking-success");
  }

  const availableDates = Array.from(new Set(availability.map((a: any) => a.date)));

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <Link href="/directory" className="text-blue-600 hover:underline mb-6 inline-block font-medium">
          &larr; Back to Directory
        </Link>
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="bg-slate-900 px-8 py-6 text-white">
            <h1 className="text-2xl font-bold">Request a Booking</h1>
            <p className="text-slate-300 mt-1">Send a request to {professional.fullName}</p>
          </div>
          <div className="px-8 py-6 bg-slate-50 border-b border-slate-200">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-slate-500 font-semibold uppercase tracking-wider">Professional</p>
                <p className="text-lg font-bold text-slate-900">{professional.fullName}</p>
                <p className="text-slate-600">{professional.profession}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500 font-semibold uppercase tracking-wider">Rate</p>
                <p className="text-lg font-bold text-slate-900">R{professional.hourlyRateZar}/hr</p>
              </div>
            </div>
          </div>
          <form action={createBooking} className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Practice Name</label>
                <input required defaultValue={providerProfile?.practiceName || ""} name="practiceName" type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Rosebank Rehab Centre" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Contact Person</label>
                <input required defaultValue={providerProfile?.contactName || ""} name="contactName" type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Riaan van Wyk" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone Number</label>
                <input required defaultValue={providerProfile?.phone || ""} name="phone" type="tel" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="082 123 4567" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date Needed</label>
                <select required name="date" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option value="">Select an available date...</option>
                  {availableDates.length > 0 ? (
                    availableDates.map((d: any) => (
                      <option key={d} value={d}>{new Date(d).toLocaleDateString()}</option>
                    ))
                  ) : (
                    <option value="" disabled>No dates available</option>
                  )}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Time Slot Required</label>
                <select required name="timeSlot" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option value="AM">Morning (AM)</option>
                  <option value="PM">Afternoon (PM)</option>
                  <option value="FULL_DAY">Full Day</option>
                </select>
              </div>
            </div>
            <button type="submit" className="w-full mt-6 bg-blue-600 text-white font-bold py-3.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50" disabled={availableDates.length === 0}>
              {availableDates.length === 0 ? "Professional has no availability set" : "Send Booking Request"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}