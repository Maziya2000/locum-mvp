import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      
      {/* Background Image & Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/hero-bg.jpg')" }}
      >
        <div className="absolute inset-0 bg-slate-900/65 backdrop-blur-sm"></div>
      </div>

      {/* Hero Section */}
      <main className="flex-grow flex items-center justify-center relative z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-6 drop-shadow-2xl">
            Connecting <span className="text-blue-400">Healthcare</span><br className="hidden md:block" /> Professionals
          </h1>
          
          <p className="mt-4 max-w-2xl mx-auto text-xl md:text-2xl text-slate-200 mb-12 drop-shadow-lg">
            The premium locum marketplace connecting all healthcare professionals with practices across South Africa.
          </p>

          {/* The Action Buttons */}
          <div className="flex flex-col items-center justify-center gap-6 mt-12">
            
            <Link 
              href="/register" 
              className="group relative flex items-center justify-center w-56 h-56 bg-blue-600 rounded-full shadow-2xl hover:bg-blue-500 hover:scale-105 transition-all duration-300 ease-in-out border-4 border-blue-400/30"
            >
              <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-20 group-hover:opacity-0"></div>
              <span className="text-white text-2xl font-bold tracking-wide text-center">
                Register as a<br />Professional
              </span>
            </Link>

            <div className="flex flex-col sm:flex-row gap-4 mt-4">
              <Link 
                href="/register-provider" 
                className="bg-slate-900 text-white border border-slate-700 px-8 py-4 rounded-full font-semibold shadow-lg hover:bg-slate-800 transition-all text-lg"
              >
                Register a Practice &rarr;
              </Link>
              <Link 
                href="/directory" 
                className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-full font-semibold shadow-lg hover:bg-white/20 transition-all text-lg"
              >
                Find a Professional
              </Link>
            </div>
            
            <Link 
              href="/login" 
              className="text-slate-200 hover:text-white font-medium transition-colors mt-2"
            >
              Already have an account? Log in
            </Link>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 py-6 text-center mt-auto bg-slate-900/50 backdrop-blur-md">
        <p className="text-slate-300 text-sm">
          &copy; {new Date().getFullYear()} Locum MVP. Built for South African Healthcare.
        </p>
      </footer>
    </div>
  );
}