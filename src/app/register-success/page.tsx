import Link from "next/link";

export default function RegisterSuccessPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full text-center border border-slate-100">
        
        {/* Big Green Tick */}
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-2">Profile Submitted!</h1>
        
        <p className="text-slate-600 mb-8">
          Thank you for joining the network. Your profile and certificate have been received and are currently pending review by our admin team.
        </p>

        <div className="space-y-3">
          {/* Return to Homepage */}
          <Link 
            href="/" 
            className="bg-slate-900 text-white px-6 py-3 rounded-lg font-semibold hover:bg-slate-800 transition-colors w-full block"
          >
            Return to Home
          </Link>

          {/* Register Another */}
          <Link 
            href="/register" 
            className="bg-white text-slate-700 border border-slate-300 px-6 py-3 rounded-lg font-semibold hover:bg-slate-50 transition-colors w-full block"
          >
            Register Another Professional
          </Link>
        </div>

      </div>
    </div>
  );
}