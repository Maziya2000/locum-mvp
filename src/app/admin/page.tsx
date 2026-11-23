import { db } from "@/prisma/db";
import { revalidatePath } from "next/cache";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const pendingProfessionals = await db.orm.public.ProfessionalProfile
    .where({ status: "PENDING" })
    .all(); 

  async function verifyProfessional(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    
    await db.orm.public.ProfessionalProfile
      .where({ id })
      .update({
        status: "VERIFIED",
        verifiedAt: new Date(),
      });
    
    revalidatePath("/admin");
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      
      {/* Header with the Bookings Link */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Admin Verification Dashboard</h1>
        <Link href="/admin/bookings" className="bg-white border border-slate-300 text-slate-900 px-4 py-2 rounded-lg font-semibold hover:bg-slate-50 transition-colors shadow-sm">
          View Bookings &rarr;
        </Link>
      </div>
      
      {pendingProfessionals.length === 0 ? (
        <p className="text-slate-500">No pending professionals to verify.</p>
      ) : (
        <div className="grid gap-4">
          {pendingProfessionals.map((prof) => (
            <div key={prof.id} className="border p-6 rounded-lg shadow-sm bg-white text-gray-900 flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold">{prof.fullName}</h2>
                <p className="text-gray-700">{prof.profession} • {prof.council} (Reg: {prof.registrationNo})</p>
                <p className="text-gray-700">Location: {prof.suburb}, {prof.city}</p>
                <p className="text-gray-700">Rate: R{prof.hourlyRateZar}/hr</p>
                <a href={prof.documentUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm mt-2 block font-medium">
                  View Uploaded Certificate
                </a>
              </div>
              <form action={verifyProfessional}>
                <input type="hidden" name="id" value={prof.id} />
                <button 
                  type="submit" 
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 font-medium cursor-pointer"
                >
                  Verify Profile
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}