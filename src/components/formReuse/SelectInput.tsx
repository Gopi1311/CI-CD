import React from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";

interface SelectInputProps {
  label: string;
  register: UseFormRegisterReturn;
  error?: FieldError;
  options: { label: string; value: string }[];
}

 const SelectInput: React.FC<SelectInputProps> = ({
  label,
  register,
  error,
  options,
}) => {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>

      <select
        {...register}
        className="w-full px-3 py-2 border rounded-lg"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {error && <p className="text-red-600 text-xs">{error.message}</p>}
    </div>
  );
};

export default SelectInput;