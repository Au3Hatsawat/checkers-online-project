import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const [text, setText] = useState("");
  const fullText = "WELCOME";
  const [showContent, setShowContent] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setText(fullText.slice(0, i + 1));
      i++;
      if (i === fullText.length) {
        clearInterval(interval);
        setTimeout(() => setShowContent(true), 300);
      }
    }, 120);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center flex-1 py-4 relative overflow-hidden">
      {/* Simple background glow */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#769656] rounded-full opacity-8 blur-3xl"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-6">
        {/* Main text */}
        <h1 className="text-7xl md:text-8xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#81b64c] via-[#a3d977] to-[#81b64c] tracking-wider">
          {text}
          <span className="animate-pulse text-[#a3d977]">|</span>
        </h1>

        {/* Subtitle */}
        <div className={`transition-all duration-700 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <p className="text-gray-400 text-lg tracking-wide">
            เข้าสู่เกมหมากฮอส
          </p>
        </div>

        {/* Button */}
        <div className={`mt-4 transition-all duration-700 delay-200 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <button onClick={() => navigate("/play")} className="px-8 py-4 cursor-pointer bg-gradient-to-br from-[#769656] to-[#5a7542] hover:from-[#81b64c] hover:to-[#6a8552] text-white text-lg font-bold rounded-xl transition-all duration-300 shadow-lg">
            เริ่มเล่น
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;