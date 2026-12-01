import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-slate-950">
      
      {/* 1. THE BACKGROUND IMAGE */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/hero-bg.png')" }}
      >
        {/* 2. THE DARK OVERLAY & GRADIENTS (Makes text pop) */}
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-[2px]"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/20 blur-[120px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/20 blur-[120px]"></div>
      </div>

      <main className="flex-grow flex items-center justify-center relative z-10 pt-20 pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-slate-700 text-slate-300 text-sm font-medium mb-8 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            South Africa's Premium Locum Network
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight mb-8 leading-tight drop-shadow-2xl">
            Connecting <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Healthcare</span><br className="hidden md:block" /> Professionals
          </h1>
          
          <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-300 mb-14 drop-shadow-lg">
            The premium locum marketplace bridging the gap between healthcare professionals and top-tier medical practices.
          </p>

          <div className="flex flex-col items-center gap-8">
            
            <Link 
              href="/register" 
              className="group relative flex items-center justify-center w-56 h-56 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full shadow-[0_0_40px_rgba(59,130,246,0.3)] hover:shadow-[0_0_60px_rgba(59,130,246,0.5)] hover:scale-105 transition-all duration-300 ease-in-out border border-white/20"
            >
              <div className="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-10 group-hover:opacity-0 duration-1000"></div>
              <span className="text-white text-2xl font-bold tracking-wide text-center">
                Register as a<br />Professional
              </span>
            </Link>

            <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full justify-center">
              <Link 
                href="/register-provider" 
                className="bg-white text-slate-900 px-8 py-4 rounded-full font-bold shadow-lg hover:bg-slate-100 hover:scale-105 transition-all text-lg flex items-center justify-center gap-2"
              >
                Register a Practice <span className="text-blue-600">&rarr;</span>
              </Link>
              <Link 
                href="/login" 
                className="bg-slate-800/80 backdrop-blur-md text-white border border-slate-700 px-8 py-4 rounded-full font-bold shadow-lg hover:bg-slate-700 transition-all text-lg flex items-center justify-center"
              >
                Log In
              </Link>
            </div>
            
          </div>

        </div>
      </main>

      <footer className="relative z-10 border-t border-slate-800/50 py-6 text-center mt-auto backdrop-blur-md">
        <p className="text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} Locum MVP. Built for South African Healthcare.
        </p>
      </footer>
    </div>
  );
}