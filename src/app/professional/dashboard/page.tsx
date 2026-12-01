import { db } from "@/prisma/db";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sendBookingAcceptedEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export default async function ProfessionalDashboard() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll(); }, setAll() {} } }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !user.email) redirect("/login");

  const dbUser = await db.orm.public.User.where({ email: user.email }).first();
  if (!dbUser) redirect("/login");

  const profile = await db.orm.public.ProfessionalProfile.where({ userId: dbUser.id }).first();
  if (!profile) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Profile not found</h1>
        <p className="text-slate-500 mt-2">We couldn't find a professional profile linked to {user.email}.</p>
      </div>
    );
  }

  const bookings = await db.orm.public.Booking.where({ professionalId: profile.id }).all() as any;
  const providers = await db.orm.public.ProviderProfile.all() as any;
  const users = await db.orm.public.User.all() as any; // Fetch users to find provider emails
  const availability = await db.orm.public.Availability.where({ professionalId: profile.id }).all() as any;

  // Map providers to bookings and attach their emails
  const populatedBookings = bookings.map((booking: any) => {
    const provider = providers.find((p: any) => p.id === booking.providerId);
    const providerUser = users.find((u: any) => u.id === provider?.userId);
    return { ...booking, provider: { ...provider, email: providerUser?.email } };
  });
  
  populatedBookings.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  async function updateStatus(formData: FormData) {
    "use server";
    const bookingId = formData.get("bookingId") as string;
    const newStatus = formData.get("status") as any;
    const providerEmail = formData.get("providerEmail") as string;
    const practiceName = formData.get("practiceName") as string;
    const date = formData.get("date") as string;

    await db.orm.public.Booking.where({ id: bookingId }).update({ status: newStatus });
      
    if (newStatus === "ACCEPTED" && providerEmail) {
      console.log("--- SENDING ACCEPTANCE EMAIL TO PRACTICE ---");
      await sendBookingAcceptedEmail(providerEmail, practiceName, profile.fullName, date);
    }

    revalidatePath(`/professional/dashboard`);
  }

  async function addAvailability(formData: FormData) {
    "use server";
    const date = formData.get("date") as string;
    const timeSlot = formData.get("timeSlot") as any;

    try {
      await db.orm.public.Availability.create({
        professionalId: profile.id,
        date: date,
        timeSlot: timeSlot,
      });
    } catch (error) {
      console.log("Date might already exist:", error);
    }
    
    revalidatePath(`/professional/dashboard`);
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Welcome, {profile.fullName}</h1>
          <p className="text-slate-600 mt-2">{profile.profession} • {profile.city}</p>
        </div>

        {/* Availability Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Manage Availability</h2>
          <form action={addAvailability} className="flex flex-col sm:flex-row items-end gap-4 mb-6">
            <div className="flex-1 w-full">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Available Date</label>
              <input required name="date" type="date" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500" />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Time Slot</label>
              <select required name="timeSlot" className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500">
                <option value="AM">Morning (AM)</option>
                <option value="PM">Afternoon (PM)</option>
                <option value="FULL_DAY">Full Day</option>
              </select>
            </div>
            <button type="submit" className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 w-full sm:w-auto">
              Add Date
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {availability.length === 0 ? (
              <p className="text-slate-500 text-sm">No dates added yet.</p>
            ) : (
              availability.map((slot: any) => (
                <span key={slot.id} className="bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-sm font-medium">
                  {new Date(slot.date).toLocaleDateString()} - {slot.timeSlot.replace("_", " ")}
                </span>
              ))
            )}
          </div>
        </div>

        <h2 className="text-2xl font-bold text-slate-900 mb-4">Your Booking Requests</h2>
        
        {populatedBookings.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xl text-slate-500">No booking requests yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {populatedBookings.map((booking: any) => (
              <div key={booking.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-slate-900">{booking.provider?.practiceName || "Unknown Practice"}</h3>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      booking.status === "REQUESTED" ? "bg-yellow-100 text-yellow-800" :
                      booking.status === "ACCEPTED" ? "bg-green-100 text-green-800" :
                      "bg-red-100 text-red-800"
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  <p className="text-slate-700 font-medium">Date Needed: <span className="font-normal text-slate-600">{new Date(booking.date).toLocaleDateString()}</span></p>
                  <p className="text-slate-700 font-medium">Time: <span className="font-normal text-slate-600">{booking.timeSlot.replace("_", " ")}</span></p>
                  <p className="text-slate-700 font-medium mt-2">Contact: <span className="font-normal text-slate-600">{booking.provider?.contactName} ({booking.provider?.phone})</span></p>
                </div>

                {booking.status === "REQUESTED" && (
                  <div className="flex gap-3 w-full md:w-auto">
                    <form action={updateStatus} className="flex-1 md:flex-none">
                      <input type="hidden" name="bookingId" value={booking.id} />
                      <input type="hidden" name="status" value="ACCEPTED" />
                      <input type="hidden" name="providerEmail" value={booking.provider?.email || ""} /> 
                      <input type="hidden" name="practiceName" value={booking.provider?.practiceName || ""} />
                      <input type="hidden" name="date" value={booking.date} />
                      <button type="submit" className="w-full bg-green-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-colors">
                        Accept
                      </button>
                    </form>
                    <form action={updateStatus} className="flex-1 md:flex-none">
                      <input type="hidden" name="bookingId" value={booking.id} />
                      <input type="hidden" name="status" value="DECLINED" />
                      <button type="submit" className="w-full bg-red-100 text-red-700 px-6 py-2.5 rounded-lg font-semibold hover:bg-red-200 transition-colors">
                        Decline
                      </button>
                    </form>
                  </div>
                )}
                
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}