import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { FiUser, FiLock, FiCamera, FiSave } from "react-icons/fi";
import { useAuth }   from "../../hooks/useAuth";
import api           from "../../services/api";
import { ENDPOINTS } from "../../constants/apiEndpoints";
import { extractApiErrors } from "../../utils/validateForm";
import { toast } from "react-toastify";
import PrimaryButton from "../../components/buttons/PrimaryButton";
import Spinner from "../../components/loaders/Spinner";

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profileLoading, setProfileLoading] = useState(false);
  const [passLoading,    setPassLoading]    = useState(false);
  const [avatarLoading,  setAvatarLoading]  = useState(false);

  const profileForm = useForm({ defaultValues: { name: user?.name || "", theme: user?.preferences?.theme || "dark" } });
  const passForm    = useForm();

  const handleProfileSave = async (data) => {
    setProfileLoading(true);
    try {
      const res = await api.put(ENDPOINTS.PROFILE.UPDATE, { name: data.name, preferences: { theme: data.theme } });
      updateUser(res.data.data);
      toast.success("Profile updated!");
    } catch (e) { toast.error(extractApiErrors(e)); }
    finally { setProfileLoading(false); }
  };

  const handlePasswordChange = async (data) => {
    setPassLoading(true);
    try {
      await api.put(ENDPOINTS.PROFILE.PASSWORD, {
        currentPassword: data.currentPassword,
        newPassword:     data.newPassword,
        confirmPassword: data.confirmPassword
      });
      toast.success("Password changed successfully. Please log in again.");
      passForm.reset();
    } catch (e) { toast.error(extractApiErrors(e)); }
    finally { setPassLoading(false); }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarLoading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await api.put(ENDPOINTS.PROFILE.AVATAR, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      updateUser({ avatar: res.data.data.avatar });
      toast.success("Avatar updated!");
    } catch (e) { toast.error(extractApiErrors(e)); }
    finally { setAvatarLoading(false); }
  };

  const InputField = ({ label, name, type = "text", form, rules, placeholder }) => (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1.5">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        className={`w-full bg-dark-700/50 border ${form.formState.errors[name] ? "border-red-500" : "border-white/10"} rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 transition-colors`}
        {...form.register(name, rules)}
      />
      {form.formState.errors[name] && <p className="text-red-400 text-xs mt-1">{form.formState.errors[name].message}</p>}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
          <FiUser className="text-primary-400" /> Profile
        </h1>
        <p className="text-slate-400 mt-1">Manage your account settings and preferences.</p>
      </div>

      {/* Avatar */}
      <div className="glass-card p-6 mb-5">
        <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2"><FiCamera size={16} className="text-accent-400" /> Avatar</h2>
        <div className="flex items-center gap-6">
          {user?.avatar ? (
            <img src={user.avatar} alt="avatar" className="w-20 h-20 rounded-2xl object-cover" />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-primary-600 flex items-center justify-center text-3xl font-bold text-white">
              {user?.name?.[0]?.toUpperCase()}
            </div>
          )}
          <div>
            <label className="relative cursor-pointer">
              <span className="flex items-center gap-2 px-4 py-2 bg-primary-600/20 hover:bg-primary-600/30 border border-primary-500/30 text-primary-400 rounded-xl text-sm font-medium transition-all">
                {avatarLoading ? <Spinner size="sm" /> : <FiCamera size={14} />}
                Upload Photo
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </label>
            <p className="text-slate-500 text-xs mt-2">Max 5MB. JPG, PNG, WebP</p>
          </div>
        </div>
      </div>

      {/* Profile info */}
      <div className="glass-card p-6 mb-5">
        <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2"><FiUser size={16} className="text-primary-400" /> Account Info</h2>
        <form onSubmit={profileForm.handleSubmit(handleProfileSave)} className="space-y-4">
          <InputField label="Full Name" name="name" form={profileForm}
            rules={{ required: "Name is required", minLength: { value: 2, message: "Min 2 characters" } }} placeholder="Your name" />
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Email (read-only)</label>
            <input type="email" value={user?.email || ""} disabled className="w-full bg-dark-700/30 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-slate-400 cursor-not-allowed" readOnly />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Theme Preference</label>
            <select
              className="w-full bg-dark-700/50 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary-500"
              {...profileForm.register("theme")}
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </select>
          </div>
          <PrimaryButton type="submit" loading={profileLoading} icon={FiSave}>Save Changes</PrimaryButton>
        </form>
      </div>

      {/* Change password */}
      <div className="glass-card p-6">
        <h2 className="font-display font-semibold text-white mb-4 flex items-center gap-2"><FiLock size={16} className="text-yellow-400" /> Change Password</h2>
        <form onSubmit={passForm.handleSubmit(handlePasswordChange)} className="space-y-4">
          <InputField label="Current Password"  name="currentPassword" type="password" form={passForm} rules={{ required: "Required" }} placeholder="••••••••" />
          <InputField label="New Password"       name="newPassword"     type="password" form={passForm}
            rules={{ required: "Required", minLength: { value: 8, message: "Min 8 chars" }, pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: "Needs upper, lower, number" } }} placeholder="Min 8 characters" />
          <InputField label="Confirm New Password" name="confirmPassword" type="password" form={passForm}
            rules={{ required: "Required", validate: (v) => v === passForm.watch("newPassword") || "Passwords don't match" }} placeholder="Repeat new password" />
          <PrimaryButton type="submit" loading={passLoading}>Update Password</PrimaryButton>
        </form>
      </div>
    </div>
  );
};

export default Profile;
