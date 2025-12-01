import React from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";

interface TextInputProps {
  label: string;
  type?: string;
  register: UseFormRegisterReturn;
  error?: FieldError;
  placeholder?: string;
  readOnly?: boolean;
}

const TextInput: React.FC<TextInputProps> = ({
  label,
  type = "text",
  register,
  error,
  placeholder,
  readOnly,
}) => {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>

      <input
        {...register}
        type={type}
        placeholder={placeholder}
        readOnly={readOnly}
        className="w-full px-3 py-2 border rounded-lg focus:ring focus:ring-blue-300"
      />

      {error && <p className="text-red-600 text-xs">{error.message}</p>}
    </div>
  );
};

export default TextInput;
