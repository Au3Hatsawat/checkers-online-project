import { useEffect, useState } from 'react';
import { Crown, Sparkles, Circle, Star, Shield } from 'lucide-react';

const CheckerLogo = ({ className = "" }) => {
  return (
    <div className={`relative ${className}`}>
      <div className="relative flex items-center gap-6">
        {/* Left piece - 3D effect */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#a3d977] to-[#769656] rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-all duration-500 animate-pulse"></div>
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[#a3d977] via-[#81b64c] to-[#769656] shadow-2xl flex items-center justify-center transform group-hover:scale-110 transition-all duration-500" style={{ boxShadow: '0 20px 50px rgba(118, 150, 86, 0.4), inset 0 -10px 20px rgba(0, 0, 0, 0.2)' }}>
            <Crown className="w-12 h-12 text-[#1a1816]" strokeWidth={2.5} />
          </div>
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/40 via-transparent to-transparent"></div>
          <div className="absolute -top-3 -right-3 w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-xl animate-bounce" style={{ animationDuration: '2s' }}>
            <Star className="w-4 h-4 text-white fill-white" />
          </div>
        </div>

        {/* Center text - Glassmorphism */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-[#769656]/20 to-[#a3d977]/20 rounded-3xl blur-xl"></div>
          <div className="relative bg-gradient-to-br from-white/5 to-white/0 backdrop-blur-sm border border-white/10 rounded-3xl px-8 py-6 shadow-2xl">
            <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#a3d977] via-[#f5f5dc] to-[#a3d977] tracking-tighter leading-none mb-2" style={{ textShadow: '0 0 40px rgba(163, 217, 119, 0.5)' }}>
              CHECKER
            </h1>
            <div className="h-1.5 w-full bg-gradient-to-r from-[#769656] via-[#a3d977] to-[#769656] rounded-full shadow-lg"></div>
          </div>
        </div>

        {/* Right piece - 3D effect */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-[#f5f5dc] to-[#d4c5a9] rounded-full blur-2xl opacity-30 group-hover:opacity-50 transition-all duration-500 animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-[#f5f5dc] via-[#e8dcc8] to-[#d4c5a9] shadow-2xl flex items-center justify-center transform group-hover:scale-110 transition-all duration-500" style={{ boxShadow: '0 20px 50px rgba(212, 197, 169, 0.3), inset 0 -10px 20px rgba(0, 0, 0, 0.15)' }}>
            <Circle className="w-10 h-10 text-[#1a1816]" strokeWidth={3} />
          </div>
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/50 via-transparent to-transparent"></div>
        </div>
      </div>
    </div>
  );
};


// Main HomePage Component
const HomePage = () => {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-1 flex-col relative overflow-hidden bg-gradient-to-br from-[#1a1816] via-[#262421] to-[#1a1816]">

      {/* Ultra Modern Background */}
      <div className="absolute inset-0 z-0">
        {/* Animated gradient mesh */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-0 w-[800px] h-[800px] bg-gradient-to-br from-[#769656] to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }}></div>
          <div className="absolute top-1/2 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-[#a3d977] to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }}></div>
          <div className="absolute bottom-0 left-1/3 w-[700px] h-[700px] bg-gradient-to-tr from-[#81b64c] to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDuration: '12s', animationDelay: '4s' }}></div>
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(rgba(163, 217, 119, 0.3) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(163, 217, 119, 0.3) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}></div>

        {/* Floating geometric shapes */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute opacity-10"
            style={{
              left: `${10 + i * 12}%`,
              top: `${15 + (i % 4) * 20}%`,
              animation: `floatShape ${12 + i * 2}s ease-in-out infinite`,
              animationDelay: `${i * 0.8}s`
            }}
          >
            {i % 3 === 0 ? (
              <div className="w-16 h-16 border-2 border-[#a3d977] rounded-lg transform rotate-45"></div>
            ) : i % 3 === 1 ? (
              <div className="w-14 h-14 border-2 border-[#769656] rounded-full"></div>
            ) : (
              <Crown className="w-12 h-12 text-[#a3d977]" />
            )}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes floatShape {
          0%, 100% { transform: translate(0, 0) rotate(0deg); opacity: 0.1; }
          50% { transform: translate(30px, -40px) rotate(180deg); opacity: 0.2; }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8 py-16">
        <div className="max-w-7xl w-full space-y-16">

          {/* Logo Section */}
          <div
            className={`flex justify-center transition-all duration-1000 ease-out ${showContent ? "opacity-100 scale-100" : "opacity-0 scale-90"
              }`}
          >
            <CheckerLogo />
          </div>

          {/* Hero Section with Glassmorphism */}
          <div
            className={`text-center space-y-8 transition-all duration-700 delay-200 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
              }`}
          >
            <div>
              <h2 className="text-6xl md:text-7xl font-black text-white mb-4 tracking-tight" style={{ textShadow: '0 0 60px rgba(163, 217, 119, 0.3)' }}>
                Checkers Game
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#a3d977] to-[#769656] mt-2">
                  Online Global Arena
                </span>
              </h2>
              <p className="text-xl md:text-2xl text-gray-300 flex items-center justify-center gap-3">
                <Sparkles className="w-6 h-6 text-[#a3d977]" />
                Challenge Your Mind • Compete Worldwide
                <Sparkles className="w-6 h-6 text-[#a3d977]" />
              </p>
            </div>
          </div>

          {/* CTA Section */}
          <div
            className={`flex flex-col items-center gap-6 transition-all duration-700 delay-400 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
              }`}
          >
            <button className="group relative">
              {/* Glow effect */}
              <div className="absolute -inset-4 bg-gradient-to-r from-[#769656] via-[#a3d977] to-[#769656] rounded-3xl blur-2xl opacity-50 group-hover:opacity-75 transition-opacity duration-500 animate-pulse"></div>

              {/* Shimmer effect */}
              <div className="absolute inset-0 rounded-2xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" style={{ animation: 'shimmer 3s infinite' }}></div>
              </div>
            </button>

            <div className="flex items-center gap-3 text-gray-400">
              <Shield className="w-5 h-5" />
              <span>100% Free • No Download • Play Instantly</span>
            </div>
          </div>

        </div>
      </div>

      {/* Modern Corner Decorations */}
      <div className="absolute top-0 left-0 w-32 h-32 border-l-4 border-t-4 border-[#769656]/30 rounded-tl-3xl"></div>
      <div className="absolute top-0 right-0 w-32 h-32 border-r-4 border-t-4 border-[#769656]/30 rounded-tr-3xl"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 border-l-4 border-b-4 border-[#769656]/30 rounded-bl-3xl"></div>
      <div className="absolute bottom-0 right-0 w-32 h-32 border-r-4 border-b-4 border-[#769656]/30 rounded-br-3xl"></div>
    </div>
  );
};

export default HomePage;