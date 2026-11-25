import { db } from "@/prisma/db";
import Link from "next/link";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ProviderDashboard() {
  // 1. Figure out who is logged in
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

  // 2. Find their provider profile
  const dbUser = await db.orm.public.User
    .where({ email: user.email })
    .first();

  if (!dbUser) {
    redirect("/login");
  }

  const providerProfile = await db.orm.public.ProviderProfile
    .where({ userId: dbUser.id })
    .first();

  if (!providerProfile) {
    return (
      <div className="p-10 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Provider Profile not found</h1>
        <p className="text-slate-500 mt-2">We couldn't find a practice profile linked to {user.email}.</p>
      </div>
    );
  }

  // 3. Fetch all bookings made by this practice
  const bookings = await db.orm.public.Booking
    .where({ providerId: providerProfile.id })
    .all() as any;
    
  const professionals = await db.orm.public.ProfessionalProfile.all() as any;

  const populatedBookings = bookings.map((booking: any) => {
    const professional = professionals.find((p: any) => p.id === booking.professionalId);
    return { ...booking, professional };
  });

  populatedBookings.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-end mb-10 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Welcome, {providerProfile.practiceName}</h1>
            <p className="text-slate-600 mt-2">Manage your locum requests here.</p>
          </div>
          <Link 
            href="/directory" 
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            + Book a Professional
          </Link>
        </div>

        {/* Bookings Table */}
        <h2 className="text-xl font-bold text-slate-900 mb-4">Your Booking History</h2>
        
        {populatedBookings.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xl text-slate-500">No bookings yet.</p>
            <p className="text-slate-400 mt-2">Click the button above to find a professional!</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-600">
                  <th className="p-4">Date Requested</th>
                  <th className="p-4">Professional</th>
                  <th className="p-4">Date Needed</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {populatedBookings.map((booking: any) => (
                  <tr key={booking.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 text-sm text-slate-600">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-slate-900">{booking.professional?.fullName || "Unknown"}</p>
                      <p className="text-sm text-slate-500">{booking.professional?.profession || ""}</p>
                    </td>
                    <td className="p-4 text-sm text-slate-600">
                      <p className="font-medium text-slate-900">{new Date(booking.date).toLocaleDateString()}</p>
                      <p>{booking.timeSlot.replace("_", " ")}</p>
                    </td>
                    <td className="p-4">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        booking.status === "REQUESTED" ? "bg-yellow-100 text-yellow-800" :
                        booking.status === "ACCEPTED" ? "bg-green-100 text-green-800" :
                        "bg-red-100 text-red-800"
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}