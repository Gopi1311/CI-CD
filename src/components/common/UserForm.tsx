import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  type User,
  type UserCreateDTO,
  type UserUpdateDTO,
  type UserFormDTO,
  UserUpdateSchema,
  UserCreateSchema,
} from "../../validation/userSchema";

import TextInput from "../formReuse/TextInput";
import TextArea from "../formReuse/TextArea";
import SelectInput from "../formReuse/SelectInput";

interface UserFormProps {
  editingUser: User | null;
  onSubmitForm: (data: UserCreateDTO | UserUpdateDTO) => void;
  onCancel: () => void;
}

const UserForm: React.FC<UserFormProps> = ({
  editingUser,
  onSubmitForm,
  onCancel,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormDTO>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      role: "member",
      password: "",
    },
    resolver: zodResolver(editingUser ? UserUpdateSchema : UserCreateSchema),
  });

  /* Reset form when editing */
  useEffect(() => {
    if (editingUser) {
      reset({
        name: editingUser.name,
        email: editingUser.email,
        phone: editingUser.phone || "",
        address: editingUser.address || "",
        role: editingUser.role as "member" | "librarian" | "admin",
        password: "",
      });
    } else {
      reset({
        name: "",
        email: "",
        phone: "",
        address: "",
        role: "member",
        password: "",
      });
    }
  }, [editingUser, reset]);

  const onSubmit = (data: UserFormDTO) => {
    if (editingUser) {
      const updateData: UserUpdateDTO = {
        name: data.name,
        phone: data.phone,
        address: data.address,
        role: data.role,
      };
      onSubmitForm(updateData);
    } else {
      const validated = UserCreateSchema.parse(data);
      onSubmitForm(validated);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-xl font-bold mb-4">
          {editingUser ? "Edit User" : "Add New User"}
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* NAME */}
          <TextInput
            label="Full Name"
            register={register("name")}
            error={errors.name}
          />

          {/* EMAIL - Only Create */}
          {!editingUser && (
            <TextInput
              label="Email"
              type="email"
              register={register("email")}
              error={errors.email}
            />
          )}

          {/* PASSWORD - Only Create */}
          {!editingUser && (
            <TextInput
              label="Password"
              type="password"
              register={register("password")}
              error={errors.password}
            />
          )}

          {/* PHONE */}
          <TextInput
            label="Phone"
            register={register("phone")}
            error={errors.phone}
          />

          {/* ADDRESS */}
          <TextArea
            label="Address"
            register={register("address")}
            error={errors.address}
          />

          {/* ROLE */}
          <SelectInput
            label="User Role"
            register={register("role")}
            error={errors.role}
            options={[
              { label: "Member", value: "member" },
              { label: "Librarian", value: "librarian" },
              { label: "Admin", value: "admin" },
            ]}
          />

          {/* BUTTONS */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border rounded-lg"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              {editingUser ? "Update User" : "Add User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
