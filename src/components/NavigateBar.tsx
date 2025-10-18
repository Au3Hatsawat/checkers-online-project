import { Home, Play, LogIn, UserPlus, Crown, User, LogOut, Settings, Trophy } from "lucide-react"
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/useAuth";

const NavigateBar = () => {
    const { user, logout } = useAuth();

    return (
        <div className="sticky top-0 w-16 h-[100vh] bg-[#262421] flex flex-col items-center py-4 border-r border-[#3d3935]">
            {/* Logo */}
            <div className="w-10 h-10 bg-gradient-to-br from-[#769656] to-[#5a7542] rounded flex items-center justify-center text-white font-bold text-xl mb-6">
                <Crown className="text-yellow-300" />
            </div>

            {/* Main Navigation */}
            <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <Link
                    to={""}
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#3d3935] transition-colors group"
                    title="หน้าแรก"
                >
                    <Home className="text-gray-400 group-hover:text-white transition-colors" size={22} />
                </Link>
                <Link
                    to={"play"}
                    className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#3d3935] transition-colors group"
                    title="เล่นเกม"
                >
                    <Play className="text-gray-400 group-hover:text-white transition-colors" size={22} />
                </Link>
            </div>

            {/* Auth Section */}
            {user ? (
                // Logged in state
                <div className="flex flex-col gap-3 mt-4">
                    {/* User Profile */}
                    <Link
                        to={"profile"}
                        className="relative w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-[#769656] to-[#5a7542] hover:from-[#81b64c] hover:to-[#6a8552] transition-all group shadow-lg"
                        title="โปรไฟล์"
                    >
                        <User className="text-white" size={20} />
                        {/* Online indicator */}
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-[#262421]"></div>
                        <div className="absolute left-full ml-2 px-2 py-1 bg-[#3d3935] text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            โปรไฟล์
                        </div>
                    </Link>

                    {/* Leaderboard */}
                    <Link
                        to={"leaderboard"}
                        className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#3d3935] hover:bg-[#4a4541] transition-all group relative"
                        title="อันดับ"
                    >
                        <Trophy className="text-yellow-500" size={20} />
                        <div className="absolute left-full ml-2 px-2 py-1 bg-[#3d3935] text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            อันดับ
                        </div>
                    </Link>

                    {/* Settings */}
                    <Link
                        to={"settings"}
                        className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#3d3935] hover:bg-[#4a4541] transition-all group relative"
                        title="ตั้งค่า"
                    >
                        <Settings className="text-gray-400 group-hover:text-white transition-colors" size={20} />
                        <div className="absolute left-full ml-2 px-2 py-1 bg-[#3d3935] text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            ตั้งค่า
                        </div>
                    </Link>

                    {/* Divider */}
                    <div className="h-px bg-[#3d3935] my-1"></div>

                    {/* Logout */}
                    <button
                        onClick={logout}
                        className="w-10 h-10 flex items-center justify-center rounded-lg bg-red-900/30 hover:bg-red-900/50 transition-all group relative"
                        title="ออกจากระบบ"
                    >
                        <LogOut className="text-red-400" size={20} />
                        <div className="absolute left-full ml-2 px-2 py-1 bg-[#3d3935] text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            ออกจากระบบ
                        </div>
                    </button>
                </div>
            ) : (
                // Logged out state
                <div className="flex flex-col gap-3 mt-4">
                    <Link
                        to={"login"}
                        className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#769656] hover:bg-[#5a7542] transition-all group relative"
                        title="เข้าสู่ระบบ"
                    >
                        <LogIn className="text-white" size={20} />
                        <div className="absolute left-full ml-2 px-2 py-1 bg-[#3d3935] text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            เข้าสู่ระบบ
                        </div>
                    </Link>
                    <Link
                        to={"register"}
                        className="w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 transition-all group relative shadow-lg"
                        title="สมัครสมาชิก"
                    >
                        <UserPlus className="text-white" size={20} />
                        <div className="absolute left-full ml-2 px-2 py-1 bg-[#3d3935] text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            สมัครสมาชิก
                        </div>
                    </Link>
                </div>
            )}
        </div>
    )
}

export default NavigateBar;