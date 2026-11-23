import Link from "next/link";

export default function BookingSuccessPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full text-center border border-slate-100">
        
        {/* Green Checkmark Icon */}
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-2">Request Sent!</h1>
        
        <p className="text-slate-600 mb-8">
          The professional has received your booking request and will be in touch shortly to confirm the details.
        </p>

        <Link 
          href="/directory" 
          className="bg-slate-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-800 transition-colors w-full block"
        >
          Return to Directory
        </Link>
      </div>
    </div>
  );
}