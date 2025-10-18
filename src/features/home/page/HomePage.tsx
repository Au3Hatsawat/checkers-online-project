import { Crown, Users, Trophy, Zap, Sparkles, Play } from "lucide-react";

const HomePage = () => {
    return (
        <div className="flex flex-col items-center justify-center flex-1 py-8 px-4 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-10 w-64 h-64 bg-[#769656] rounded-full opacity-5 blur-3xl"></div>
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#81b64c] rounded-full opacity-5 blur-3xl"></div>
            </div>

            {/* Hero Section */}
            <div className="text-center mb-16 relative z-10">
                <div className="flex items-center justify-center gap-4 mb-6">
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#769656] to-[#5a7542] rounded-2xl blur-xl opacity-50 animate-pulse"></div>
                        <div className="relative w-20 h-20 bg-gradient-to-br from-[#769656] to-[#5a7542] rounded-2xl flex items-center justify-center shadow-2xl transform hover:scale-110 transition-transform">
                            <Crown className="w-12 h-12 text-yellow-300" />
                        </div>
                    </div>
                    <div>
                        <h1 className="text-7xl font-bold text-white mb-2 tracking-tight">Checkers</h1>
                        <div className="flex items-center gap-2 justify-center">
                            <Sparkles className="w-5 h-5 text-yellow-300" />
                            <p className="text-2xl text-[#81b64c] font-semibold">เกมหมากฮอสออนไลน์</p>
                            <Sparkles className="w-5 h-5 text-yellow-300" />
                        </div>
                    </div>
                </div>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
                    ท้าทายสมองและกลยุทธ์ของคุณในเกมหมากฮอสคลาสสิก<br />
                    พร้อมประสบการณ์การเล่นที่ทันสมัยและลื่นไหล
                </p>
            </div>

            {/* CTA Button */}
            <div className="mb-20 relative z-10">
                <button className="group relative bg-gradient-to-r from-[#769656] via-[#81b64c] to-[#769656] hover:from-[#81b64c] hover:via-[#92c75d] hover:to-[#81b64c] text-white font-bold py-5 px-12 rounded-2xl transition-all transform hover:scale-105 shadow-2xl text-xl flex items-center gap-3">
                    <Play className="w-7 h-7 group-hover:translate-x-1 transition-transform" />
                    <span>เริ่มเล่นเลย</span>
                    <div className="absolute inset-0 bg-white rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
                </button>
                <p className="text-center text-gray-500 text-sm mt-4">ไม่ต้องดาวน์โหลด • เริ่มเล่นได้ทันที</p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full relative z-10">
                <div className="group bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] hover:border-[#769656] rounded-2xl p-8 text-center transition-all hover:transform hover:scale-105 hover:shadow-2xl">
                    <div className="flex justify-center mb-5">
                        <div className="relative">
                            <div className="absolute inset-0 bg-[#769656] rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity"></div>
                            <div className="relative w-16 h-16 bg-gradient-to-br from-[#769656] to-[#5a7542] rounded-2xl flex items-center justify-center shadow-lg">
                                <Users className="w-8 h-8 text-white" />
                            </div>
                        </div>
                    </div>
                    <h3 className="text-white font-bold text-xl mb-3">เล่นออนไลน์</h3>
                    <p className="text-gray-400 text-base leading-relaxed">แข่งขันกับผู้เล่นจากทั่วโลก พบเพื่อนใหม่และฝึกฝนทักษะของคุณ</p>
                </div>

                <div className="group bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] hover:border-[#81b64c] rounded-2xl p-8 text-center transition-all hover:transform hover:scale-105 hover:shadow-2xl">
                    <div className="flex justify-center mb-5">
                        <div className="relative">
                            <div className="absolute inset-0 bg-[#81b64c] rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity"></div>
                            <div className="relative w-16 h-16 bg-gradient-to-br from-[#81b64c] to-[#6a9542] rounded-2xl flex items-center justify-center shadow-lg">
                                <Trophy className="w-8 h-8 text-yellow-300" />
                            </div>
                        </div>
                    </div>
                    <h3 className="text-white font-bold text-xl mb-3">จัดอันดับ</h3>
                    <p className="text-gray-400 text-base leading-relaxed">ปีนอันดับและแข่งขันชิงแชมป์ พิสูจน์ว่าคุณคือผู้เล่นที่เก่งที่สุด</p>
                </div>

                <div className="group bg-gradient-to-br from-[#262421] to-[#1a1816] border-2 border-[#3d3935] hover:border-[#92c75d] rounded-2xl p-8 text-center transition-all hover:transform hover:scale-105 hover:shadow-2xl">
                    <div className="flex justify-center mb-5">
                        <div className="relative">
                            <div className="absolute inset-0 bg-[#92c75d] rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity"></div>
                            <div className="relative w-16 h-16 bg-gradient-to-br from-[#92c75d] to-[#769656] rounded-2xl flex items-center justify-center shadow-lg">
                                <Zap className="w-8 h-8 text-white" />
                            </div>
                        </div>
                    </div>
                    <h3 className="text-white font-bold text-xl mb-3">เล่นง่าย</h3>
                    <p className="text-gray-400 text-base leading-relaxed">อินเทอร์เฟซที่เรียบง่าย เริ่มเล่นได้ทันทีไม่ต้องดาวน์โหลด</p>
                </div>
            </div>

            {/* Stats Section */}
            <div className="mt-20 grid grid-cols-3 gap-12 max-w-3xl w-full relative z-10">
                <div className="text-center">
                    <div className="text-4xl font-bold text-[#81b64c] mb-2">10K+</div>
                    <div className="text-gray-500 text-sm">ผู้เล่นออนไลน์</div>
                </div>
                <div className="text-center border-x border-[#3d3935]">
                    <div className="text-4xl font-bold text-[#81b64c] mb-2">50K+</div>
                    <div className="text-gray-500 text-sm">เกมที่เล่นต่อวัน</div>
                </div>
                <div className="text-center">
                    <div className="text-4xl font-bold text-[#81b64c] mb-2">24/7</div>
                    <div className="text-gray-500 text-sm">พร้อมเล่นตลอดเวลา</div>
                </div>
            </div>
        </div>
    );
};

export default HomePage;