import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && !loading) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, loading, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-950 via-blue-900 to-slate-950">
        <div className="animate-pulse">
          <div className="h-12 w-12 bg-red-600 rounded-full"></div>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-slate-950 overflow-hidden">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
      </div>
      
      {/* Subtle blue glow overlay */}
      <div className="absolute inset-0 bg-blue-600/10" />
      
      <div className="relative flex flex-col items-center gap-6 sm:gap-10 p-4 sm:p-8 max-w-2xl w-full">
        {/* Top Alert Bar */}
        <div className="w-full space-y-4">
          <div className="bg-yellow-400 text-black py-2 px-3 sm:px-6 text-center font-black text-[0.6rem] sm:text-xs tracking-[0.2em] sm:tracking-[0.3em] shadow-2xl border-y-4 border-black">
            ⚠️ AUTHORIZED ACCESS ONLY ⚠️
          </div>
          
          {/* Main Emergency Banner */}
          <div className="relative">
            <div className="absolute inset-0 bg-red-600 blur-xl opacity-75 animate-pulse" />
            <div className="relative bg-gradient-to-r from-red-600 via-red-500 to-red-600 text-white py-4 sm:py-6 px-4 sm:px-8 text-center shadow-2xl border-4 border-red-800">
              <div className="text-3xl sm:text-5xl font-black tracking-wider mb-2" style={{ textShadow: '0 0 20px rgba(0,0,0,0.5), 0 0 40px rgba(255,0,0,0.3)' }}>
                EMERGENCY
              </div>
              <div className="text-base sm:text-2xl font-bold tracking-[0.15em] sm:tracking-[0.2em]">
                NOTIFICATION SYSTEM
              </div>
              <div className="mt-2 sm:mt-3 text-xs sm:text-sm font-semibold tracking-wide sm:tracking-widest opacity-90">
                PRINCE GEORGE'S COUNTY • MARYLAND
              </div>
            </div>
          </div>
        </div>
        
        {/* Access Instructions */}
        <div className="bg-white/95 backdrop-blur-sm rounded-lg p-6 sm:p-8 shadow-2xl border-2 border-red-200 w-full">
          <div className="text-center space-y-4">
            <div className="inline-block bg-red-100 text-red-800 px-4 py-2 rounded-full text-sm font-bold">
              🔐 SECURE ACCESS REQUIRED
            </div>
            <p className="text-gray-700 font-medium text-base sm:text-lg">
              Authenticate to access representative contact system
            </p>
          </div>
          
          <Button
            onClick={() => {
              window.location.href = getLoginUrl();
            }}
            size="lg"
            className="w-full mt-6 shadow-xl hover:shadow-2xl transition-all bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold text-base sm:text-lg tracking-wide border-2 border-blue-800 hover:scale-[1.02] transform py-4 sm:py-6"
          >
            Sign In
          </Button>
        </div>
      </div>
      
      {/* Logo in bottom-left corner */}
      <a 
        href="https://orusgroup.com" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 block"
      >
        <img
          src="/orus-full-logo.png"
          alt="Orus Group"
          className="h-8 sm:h-12 w-auto object-contain brightness-0 invert opacity-90 hover:opacity-100 transition-opacity drop-shadow-lg cursor-pointer"
        />
      </a>
    </div>
  );
}
