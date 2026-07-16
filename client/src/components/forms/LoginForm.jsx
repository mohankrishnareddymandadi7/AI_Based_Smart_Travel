import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";
import PrimaryButton from "../buttons/PrimaryButton";

const LoginForm = ({ onSubmit, loading }) => {
  const [showPwd, setShowPwd] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
        <div className="relative">
          <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="email"
            placeholder="you@example.com"
            className={`w-full bg-dark-700/50 border ${errors.email ? "border-red-500" : "border-white/10"} rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 transition-colors`}
            {...register("email", {
              required: "Email is required",
              pattern:  { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email" }
            })}
          />
        </div>
        {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
        <div className="relative">
          <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            type={showPwd ? "text" : "password"}
            placeholder="••••••••"
            className={`w-full bg-dark-700/50 border ${errors.password ? "border-red-500" : "border-white/10"} rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 transition-colors`}
            {...register("password", { required: "Password is required" })}
          />
          <button type="button" onClick={() => setShowPwd((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
            {showPwd ? <FiEyeOff size={16} /> : <FiEye size={16} />}
          </button>
        </div>
        {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
      </div>

      <PrimaryButton type="submit" loading={loading} className="w-full justify-center mt-2">
        Sign In
      </PrimaryButton>
    </form>
  );
};

export default LoginForm;
