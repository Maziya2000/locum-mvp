import { db } from "@/prisma/db";
import Link from "next/link";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { calculateDistance } from "@/lib/geo";

export const dynamic = "force-dynamic";

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ profession?: string; city?: string }>;
}) {
  const params = await searchParams;
  const searchProfession = params.profession || "";
  const searchCity = params.city || "";

  // 1. Get the logged-in Provider's location
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll(); }, setAll() {} } }
  );

  const { data: { user } } = await supabase.auth.getUser();
  let providerLat = null;
  let providerLng = null;

  if (user && user.email) {
    const dbUser = await db.orm.public.User.where({ email: user.email }).first();
    if (dbUser && dbUser.role === "PROVIDER") {
      const providerProfile = await db.orm.public.ProviderProfile.where({ userId: dbUser.id }).first();
      if (providerProfile) {
        providerLat = providerProfile.latitude;
        providerLng = providerProfile.longitude;
      }
    }
  }

  // 2. Fetch professionals
  const allProfessionals = await db.orm.public.ProfessionalProfile
    .where({ status: "VERIFIED" })
    .all();
  
  // 3. Filter by search AND distance
  const filteredProfessionals = allProfessionals.filter((prof) => {
    const matchesProfession = searchProfession ? prof.profession.toLowerCase().includes(searchProfession.toLowerCase()) : true;
    const matchesCity = searchCity ? prof.city.toLowerCase().includes(searchCity.toLowerCase()) : true;
    
    // Distance check (only if we have the Provider's location and the Professional's location)
    let isWithinRadius = true;
    if (providerLat && providerLng && prof.latitude && prof.longitude) {
      const distance = calculateDistance(providerLat, providerLng, prof.latitude, prof.longitude);
      const radius = prof.travelRadiusKm || 20; // Default to 20km if not set
      isWithinRadius = distance <= radius;
    }

    return matchesProfession && matchesCity && isWithinRadius;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-slate-200 pb-6 gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Find a Professional</h1>
            <p className="mt-2 text-lg text-slate-600">Browse verified healthcare professionals available for locum work.</p>
            {providerLat && (
               <p className="text-sm text-green-600 mt-2 font-medium">✓ Showing professionals who travel to your area</p>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <form className="mb-8 flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <div className="flex-1">
            <input 
              type="text" 
              name="profession" 
              defaultValue={searchProfession}
              placeholder="Search by profession (e.g. Occupational Therapist)" 
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex-1">
            <input 
              type="text" 
              name="city" 
              defaultValue={searchCity}
              placeholder="Search by city (e.g. Johannesburg)" 
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <button type="submit" className="bg-slate-900 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-slate-800 transition-colors">
            Search
          </button>
        </form>

        {/* Directory Grid */}
        {filteredProfessionals.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-100">
            <p className="text-xl text-slate-500">No professionals match your search or travel radius.</p>
            <Link href="/directory" className="text-blue-600 hover:underline mt-4 inline-block font-medium">
              Clear filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfessionals.map((prof) => (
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
                    <span className="font-semibold text-slate-700">Travels up to:</span> {prof.travelRadiusKm || 20} km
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