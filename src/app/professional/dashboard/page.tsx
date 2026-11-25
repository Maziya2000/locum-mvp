import { db } from "@/prisma/db";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ProfessionalDashboard() {
  // 1. Figure out who is logged in using Supabase cookies
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll() {} 
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user || !user.email) {
    redirect("/login");
  }

  // 2. Find their profile (Two-step lookup to avoid Prisma 8 relational bugs)
  const dbUser = await db.orm.public.User
    .where({ email: user.email })
    .first();

  if (!dbUser) {
    redirect("/login");
  }

  const profile = await db.orm.public.ProfessionalProfile
    .where({ userId: dbUser.id })
    .first();

  if (!profile) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Profile not found</h1>
        <p className="text-slate-500 mt-2">We couldn't find a professional profile linked to {user.email}.</p>
      </div>
    );
  }

  // 3. Fetch their bookings
  const bookings = await db.orm.public.Booking
    .where({ professionalId: profile.id })
    .all() as any;
    
  const providers = await db.orm.public.ProviderProfile.all() as any;

  const populatedBookings = bookings.map((booking: any) => {
    const provider = providers.find((p: any) => p.id === booking.providerId);
    return { ...booking, provider };
  });

  populatedBookings.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // 4. Server Action to Accept/Decline
  async function updateStatus(formData: FormData) {
    "use server";
    const bookingId = formData.get("bookingId") as string;
    const newStatus = formData.get("status") as any;
    
    await db.orm.public.Booking
      .where({ id: bookingId })
      .update({ status: newStatus });
      
    revalidatePath(`/professional/dashboard`);
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Welcome, {profile.fullName}</h1>
          <p className="text-slate-600 mt-2">{profile.profession} • {profile.city}</p>
          <div className="mt-4 flex gap-4">
            <Link href={`/directory`} className="text-blue-600 hover:underline font-medium text-sm">
              &larr; View public directory
            </Link>
          </div>
        </div>

        {/* Bookings List */}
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

                {/* Accept / Decline Buttons */}
                {booking.status === "REQUESTED" && (
                  <div className="flex gap-3 w-full md:w-auto">
                    <form action={updateStatus} className="flex-1 md:flex-none">
                      <input type="hidden" name="bookingId" value={booking.id} />
                      <input type="hidden" name="status" value="ACCEPTED" />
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