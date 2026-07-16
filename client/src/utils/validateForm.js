// client/src/utils/validateForm.js
export const extractApiErrors = (error) => {
  const data = error?.response?.data;
  if (!data) return error?.message || "An unexpected error occurred.";
  if (data.errors && Array.isArray(data.errors)) {
    return data.errors.map((e) => e.msg || e.message).join(". ");
  }
  return data.message || "An unexpected error occurred.";
};
