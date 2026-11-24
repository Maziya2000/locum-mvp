import { db } from "@/prisma/db";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  // 1. Fetch all the data separately to avoid the Prisma 8 'include' bug
  const bookings = await db.orm.public.Booking.all() as any;
  const professionals = await db.orm.public.ProfessionalProfile.all() as any;
  const providers = await db.orm.public.ProviderProfile.all() as any;

  // 2. Sort bookings newest first
  bookings.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // 3. Manually link the data together
  const populatedBookings = bookings.map((booking: any) => {
    const professional = professionals.find((p: any) => p.id === booking.professionalId);
    const provider = providers.find((p: any) => p.id === booking.providerId);
    return {
      ...booking,
      professional,
      provider,
    };
  });

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        <div className="flex justify-between items-end mb-10 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Booking Requests</h1>
            <p className="mt-2 text-lg text-slate-600">View all incoming locum requests from providers.</p>
          </div>
          <Link 
            href="/admin" 
            className="bg-slate-900 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-slate-800 transition-colors"
          >
            Back to Verifications
          </Link>
        </div>

        {populatedBookings.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xl text-slate-500">No booking requests yet.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-sm font-semibold text-slate-600">
                  <th className="p-4">Date Requested</th>
                  <th className="p-4">Professional</th>
                  <th className="p-4">Requested By (Practice)</th>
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
                      {/* THIS IS THE UPDATED PART: Link to professional dashboard */}
                      <Link href={`/professional/${booking.professionalId}`} className="font-semibold text-blue-600 hover:underline">
                        {booking.professional?.fullName || "Unknown"}
                      </Link>
                      <p className="text-sm text-slate-500">{booking.professional?.profession || ""}</p>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-slate-900">{booking.provider?.practiceName || "Unknown Practice"}</p>
                      <p className="text-sm text-slate-500">Contact: {booking.provider?.contactName || ""}</p>
                      <p className="text-sm text-slate-500">Ph: {booking.provider?.phone || ""}</p>
                    </td>
                    <td className="p-4 text-sm text-slate-600">
                      <p className="font-medium text-slate-900">{new Date(booking.date).toLocaleDateString()}</p>
                      <p>{booking.timeSlot.replace("_", " ")}</p>
                    </td>
                    <td className="p-4">
                      {/* Dynamic badge colors based on status */}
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