import { Crown, Mail, Lock, User, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../../../services/auth";

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
    const [errors, setErrors] = useState({
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    });
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        setErrors(prev => ({ ...prev, [name]: "" }));
    };

    const validateForm = () => {
        const newErrors = { username: "", email: "", password: "", confirmPassword: "" };
        let isValid = true;

        if (formData.username.length < 3) {
            newErrors.username = "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร";
            isValid = false;
        }

        if (!formData.email.includes("@")) {
            newErrors.email = "รูปแบบอีเมลไม่ถูกต้อง";
            isValid = false;
        }

        if (formData.password.length < 6) {
            newErrors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
            isValid = false;
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async () => {
        try {
            if (validateForm()) {
                await register(formData.username , formData.email , formData.password);
                navigate("/login");
            } else {
                throw errors
            }
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center flex-1 py-8 px-4">
            {/* Logo & Title */}
            <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#a3d977] via-[#81b64c] to-[#769656] shadow-2xl flex items-center justify-center transform group-hover:scale-110 transition-all duration-500" style={{ boxShadow: '0 20px 50px rgba(118, 150, 86, 0.4), inset 0 -10px 20px rgba(0, 0, 0, 0.2)' }}>
                        <Crown className="text-[#1a1816]" strokeWidth={2.5} />
                    </div>
                    <h1 className="text-4xl font-bold text-white">สมัครสมาชิก</h1>
                </div>
                <p className="text-gray-400">สร้างบัญชีเพื่อเริ่มเล่น Checkers</p>
            </div>

            {/* Register Card */}
            <div className="bg-[#262421] border-2 border-[#3d3935] rounded-xl shadow-2xl p-8 w-full max-w-md">
                <div className="space-y-5">
                    {/* Username */}
                    <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">
                            ชื่อผู้ใช้
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <User className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-[#3d3935] border border-[#4a4541] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#769656] focus:ring-2 focus:ring-[#769656]/20 transition-all"
                                placeholder="กรอกชื่อผู้ใช้"
                            />
                        </div>
                        {errors.username && (
                            <p className="mt-1 text-sm text-red-400">{errors.username}</p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">
                            อีเมล
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-[#3d3935] border border-[#4a4541] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#769656] focus:ring-2 focus:ring-[#769656]/20 transition-all"
                                placeholder="your@email.com"
                            />
                        </div>
                        {errors.email && (
                            <p className="mt-1 text-sm text-red-400">{errors.email}</p>
                        )}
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
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-[#3d3935] border border-[#4a4541] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#769656] focus:ring-2 focus:ring-[#769656]/20 transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                        {errors.password && (
                            <p className="mt-1 text-sm text-red-400">{errors.password}</p>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="block text-gray-300 text-sm font-bold mb-2">
                            ยืนยันรหัสผ่าน
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-3 bg-[#3d3935] border border-[#4a4541] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#769656] focus:ring-2 focus:ring-[#769656]/20 transition-all"
                                placeholder="••••••••"
                            />
                        </div>
                        {errors.confirmPassword && (
                            <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>
                        )}
                    </div>

                    {/* Submit Button */}
                    <button
                        onClick={handleSubmit}
                        className="w-full bg-gradient-to-r from-[#769656] to-[#5a7542] cursor-pointer text-white font-bold py-3 px-6 rounded-lg transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2 mt-6"
                    >
                        <span>สมัครสมาชิก</span>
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

                {/* Login Link */}
                <div className="text-center">
                    <p className="text-gray-400 text-sm">
                        มีบัญชีอยู่แล้ว?{" "}
                        <Link to={"/login"} className="text-[#769656] hover:text-[#81b64c] font-bold transition-colors">
                            เข้าสู่ระบบ
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RegisterPage;