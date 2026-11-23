import { db } from "@/prisma/db";
import Link from "next/link";

// Force Next.js to fetch fresh data every time
export const dynamic = "force-dynamic";

export default async function DirectoryPage() {
  // Fetch ONLY professionals who have been verified
  const professionals = await db.orm.public.ProfessionalProfile
    .where({ status: "VERIFIED" })
    .all();

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex justify-between items-end mb-10 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Find a Professional</h1>
            <p className="mt-2 text-lg text-slate-600">Browse verified healthcare professionals available for locum work.</p>
          </div>
          <Link 
            href="/register" 
            className="hidden sm:inline-flex bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Join the Network
          </Link>
        </div>

        {/* Directory Grid */}
        {professionals.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xl text-slate-500">No verified professionals yet.</p>
            <p className="text-slate-400 mt-2">Go to the Admin Dashboard to verify some profiles!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {professionals.map((prof) => (
              <div key={prof.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col hover:shadow-md transition-shadow">
                
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{prof.fullName}</h2>
                    <p className="text-blue-600 font-medium text-sm">{prof.profession}</p>
                  </div>
                  <span className="bg-green-100 text-green-700 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    Verified
                  </span>
                </div>

                <div className="space-y-2 mb-6 flex-grow">
                  <p className="text-slate-600 text-sm flex items-center gap-2">
                    <span className="font-semibold text-slate-700">Location:</span> {prof.suburb}, {prof.city}
                  </p>
                  <p className="text-slate-600 text-sm flex items-center gap-2">
                    <span className="font-semibold text-slate-700">Council:</span> {prof.council} (Reg: {prof.registrationNo})
                  </p>
                  <p className="text-slate-600 text-sm flex items-center gap-2">
                    <span className="font-semibold text-slate-700">Experience:</span> {prof.yearsExperience} Years
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-4 flex justify-between items-center mt-auto">
                  <div>
                    <p className="text-sm text-slate-500">Hourly Rate</p>
                    <p className="text-lg font-bold text-slate-900">
                      R{prof.hourlyRateZar}
                      {prof.flexibleRate && <span className="text-xs font-normal text-slate-500 ml-1">(Negotiable)</span>}
                    </p>
                  </div>
                  <Link 
                    href={`/book/${prof.id}`}
                    className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-800 transition-colors"
                  >
                    Request Booking
                  </Link>
                </div>
                
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}