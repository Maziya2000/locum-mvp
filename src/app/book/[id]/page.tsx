import { db } from "@/prisma/db";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  // 1. Get the professional's ID from the URL
  const resolvedParams = await params;
  
  // 2. Fetch the professional from the database using Prisma 8 syntax
  const professional = await db.orm.public.ProfessionalProfile
    .where({ id: resolvedParams.id })
    .first();

  if (!professional) {
    notFound(); // Shows a 404 page if the ID doesn't exist
  }

  // 3. The action that runs when the Provider submits the form
  async function createBooking(formData: FormData) {
    "use server";

    const practiceName = formData.get("practiceName") as string;
    const contactName = formData.get("contactName") as string;
    const phone = formData.get("phone") as string;
    const date = formData.get("date") as string;
    const timeSlot = formData.get("timeSlot") as "AM" | "PM" | "FULL_DAY";

    // For the MVP: We create a temporary Provider user on the fly, 
    // since we haven't built the Provider login system yet.
    const providerUser = await db.orm.public.User.create({
      email: `practice-${crypto.randomUUID()}@example.com`,
      authId: crypto.randomUUID(),
      role: "PROVIDER",
    });

    const providerProfile = await db.orm.public.ProviderProfile.create({
      userId: providerUser.id,
      practiceName,
      practiceType: "Private Practice",
      contactName,
      contactRole: "Owner",
      phone,
      suburb: "N/A",
      city: "N/A",
    });

    // Create the actual booking request
    await db.orm.public.Booking.create({
      professionalId: professional!.id, // FIX: Added !
      providerId: providerProfile.id,
      date: date, // FIX: Removed new Date()
      timeSlot: timeSlot,
      status: "REQUESTED",
      notes: "Please contact me to confirm details.",
    });

    // Send them to a success page
    redirect("/booking-success");
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        
        <Link href="/directory" className="text-blue-600 hover:underline mb-6 inline-block font-medium">
          &larr; Back to Directory
        </Link>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          
          {/* Header */}
          <div className="bg-slate-900 px-8 py-6 text-white">
            <h1 className="text-2xl font-bold">Request a Booking</h1>
            <p className="text-slate-300 mt-1">Send a request to {professional.fullName}</p>
          </div>

          {/* Summary Card */}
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

          {/* Form */}
          <form action={createBooking} className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Practice Name</label>
                <input required name="practiceName" type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Rosebank Rehab Centre" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Contact Person</label>
                <input required name="contactName" type="text" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="Riaan van Wyk" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Phone Number</label>
                <input required name="phone" type="tel" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none" placeholder="082 123 4567" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Date Needed</label>
                <input required name="date" type="date" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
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

            <button 
              type="submit" 
              className="w-full mt-6 bg-blue-600 text-white font-bold py-3.5 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Send Booking Request
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}