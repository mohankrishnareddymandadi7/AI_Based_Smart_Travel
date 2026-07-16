import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout";
import LoginForm  from "../../components/forms/LoginForm";
import { useAuth } from "../../hooks/useAuth";
import { extractApiErrors } from "../../utils/validateForm";
import { toast } from "react-toastify";

const Login = () => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate  = useNavigate();
  const location  = useLocation();
  const from      = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      await login(data);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(extractApiErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-display font-bold text-white mb-1">Welcome back</h2>
      <p className="text-slate-400 text-sm mb-6">Sign in to your account to continue</p>
      <LoginForm onSubmit={handleSubmit} loading={loading} />
      <p className="text-center text-sm text-slate-400 mt-6">
        Don't have an account?{" "}
        <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
