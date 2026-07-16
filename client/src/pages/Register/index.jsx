import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout    from "../../components/layout/AuthLayout";
import RegisterForm  from "../../components/forms/RegisterForm";
import { useAuth }   from "../../hooks/useAuth";
import { extractApiErrors } from "../../utils/validateForm";
import { toast } from "react-toastify";

const Register = () => {
  const { register: registerUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    setLoading(true);
    try {
      await registerUser(data);
      navigate("/dashboard");
    } catch (err) {
      toast.error(extractApiErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h2 className="text-2xl font-display font-bold text-white mb-1">Create your account</h2>
      <p className="text-slate-400 text-sm mb-6">Start your AI traffic journey today</p>
      <RegisterForm onSubmit={handleSubmit} loading={loading} />
      <p className="text-center text-sm text-slate-400 mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
