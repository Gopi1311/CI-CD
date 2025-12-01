import React from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";

interface TextAreaProps {
  label: string;
  register: UseFormRegisterReturn;
  error?: FieldError;
  rows?: number;
  placeholder?: string;
}

 const TextArea: React.FC<TextAreaProps> = ({
  label,
  register,
  error,
  rows = 3,
  placeholder,
}) => {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>

      <textarea
        {...register}
        rows={rows}
        placeholder={placeholder}
        className="w-full px-3 py-2 border rounded-lg focus:ring focus:ring-blue-300"
      />

      {error && <p className="text-red-600 text-xs">{error.message}</p>}
    </div>
  );
};

export default TextArea;