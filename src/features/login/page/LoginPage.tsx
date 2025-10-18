import { Crown, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../../contexts/useAuth";
import { Link } from "react-router-dom";

const LoginPage = () => {
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setError("");
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await login(formData.email, formData.password);
        } catch (error: unknown) {
            if (error instanceof Error) {
                setError(error.message);
            } else {
                setError("เข้าสู่ระบบไม่สำเร็จ");
            }
        }
    };

    return (
        <div className="flex flex-col items-center justify-center flex-1 py-8 px-4">
            {/* Logo & Title */}
            <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#769656] to-[#5a7542] rounded-lg flex items-center justify-center shadow-xl">
                        <Crown className="w-8 h-8 text-yellow-300" />
                    </div>
                    <h1 className="text-4xl font-bold text-white">เข้าสู่ระบบ</h1>
                </div>
                <p className="text-gray-400">ยินดีต้อนรับกลับสู่ Checkers</p>
            </div>

            {/* Login Card */}
            <div className="bg-[#262421] border-2 border-[#3d3935] rounded-xl shadow-2xl p-8 w-full max-w-md">
                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-3 bg-red-900/20 border border-red-700 rounded-lg text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <div className="space-y-5">
                    {/* Email */}
                    <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">
                            อีเมลหรือชื่อผู้ใช้
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                type="text"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-[#3d3935] border border-[#4a4541] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#769656] focus:ring-2 focus:ring-[#769656]/20 transition-all"
                                placeholder="กรอกอีเมลหรือชื่อผู้ใช้"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">
                            รหัสผ่าน
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full pl-10 pr-12 py-3 bg-[#3d3935] border border-[#4a4541] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#769656] focus:ring-2 focus:ring-[#769656]/20 transition-all"
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300 transition-colors"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center gap-2 cursor-pointer text-gray-400 hover:text-gray-300 transition-colors">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="w-4 h-4 bg-[#3d3935] border-[#4a4541] rounded focus:ring-[#769656] focus:ring-2 text-[#769656] cursor-pointer"
                            />
                            <span>จดจำฉันไว้</span>
                        </label>
                        <a href="/forgot-password" className="text-[#769656] hover:text-[#81b64c] font-bold transition-colors">
                            ลืมรหัสผ่าน?
                        </a>
                    </div>

                    {/* Submit Button */}
                    <button
                        onClick={handleSubmit}
                        className="w-full bg-gradient-to-r from-[#769656] to-[#5a7542] hover:from-[#81b64c] hover:to-[#6a8552] text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2 mt-6"
                    >
                        <span>เข้าสู่ระบบ</span>
                        <ArrowRight size={20} />
                    </button>
                </div>

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-[#3d3935]"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-[#262421] text-gray-500">หรือ</span>
                    </div>
                </div>

                {/* Sign Up Link */}
                <div className="text-center">
                    <p className="text-gray-400 text-sm">
                        ยังไม่มีบัญชี?{" "}
                        <Link to={"/register"} className="text-[#769656] hover:text-[#81b64c] font-bold transition-colors">
                            สมัครสมาชิก
                        </Link>
                        {" "}และเริ่มเล่นเลย!
                    </p>
                </div>
            </div>

            {/* Guest Login */}
            <div className="mt-6">
                <button className="text-gray-400 hover:text-white text-sm transition-colors underline">
                    เล่นแบบไม่ลงทะเบียน
                </button>
            </div>
        </div>
    );
};

export default LoginPage;