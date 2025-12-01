import React, { useState, useEffect } from "react";
import UserTable from "../../components/admin/addUsers/UserTable";
import UserForm from "../../components/common/UserForm";
import { api, getAxiosErrorMessage } from "../../congif/api";
import { toast } from "react-toastify";
import { LoadingOverlay } from "../../components/common/LoadingOverlay";
import { GlobalError } from "../../components/common/GlobalError";
import AddButton from "../../components/common/AddButton";
import { z } from "zod";
import {
  UserSchema,
  type User,
  type UserCreateDTO,
  type UserUpdateDTO,
} from "../../validation/userSchema";

const Users: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openAddUserForm = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await api.get("/users/");
      const parsed = z.array(UserSchema).parse(data);
      setUsers(parsed);
    } catch (err: unknown) {
      setError(getAxiosErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleFormSubmit = async (data: UserCreateDTO | UserUpdateDTO) => {
    try {
      let url: string;
      let body: UserCreateDTO | UserUpdateDTO;
      let method: "post" | "put";

      if (editingUser) {
        url = `/users/${editingUser._id}`;
        method = "put";

        const { name, phone, address, role } = data as UserUpdateDTO;
        body = { name, phone, address, role };
      } else {
        url = `/users/register`;
        method = "post";

        const { name, email, phone, address, role, password } =
          data as UserCreateDTO;
        body = { name, email, phone, address, role, password };
      }

      await api[method](url, body);
      toast.success(
        method === "put"
          ? "Profile updated successfully!"
          : "User created successfully!"
      );
      setShowForm(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err:unknown) {
      console.error("Error saving user:", err);
      toast.error(getAxiosErrorMessage(err));
      setShowForm(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (error) {
    return <GlobalError message={error} onRetry={fetchUsers} />;
  }

  return (
    <div className="space-y-6 relative">
      {loading && <LoadingOverlay />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <p className="text-gray-600">Manage library users and librarians</p>

        {!(users.length === 0 && !loading) && (
          <AddButton onClick={openAddUserForm} />
        )}
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-lg shadow">
        <input
          type="text"
          placeholder="Search users by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      {/* Users Table OR No Users */}
      {users.length === 0 ? (
        <div className="text-center py-10">
          <h2 className="text-xl font-semibold">No Users Available</h2>
          <p className="text-gray-500">Please add a new user to get started.</p>
          <AddButton onClick={openAddUserForm} />
        </div>
      ) : (
        <UserTable users={filteredUsers} onEdit={handleEdit} />
      )}

      {/* Modal */}
      {showForm && (
        <UserForm
          editingUser={editingUser}
          onSubmitForm={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingUser(null);
          }}
        />
      )}
    </div>
  );
};

export default Users;
