import React from "react";
import type { User } from "../../../validation/userSchema";

interface UserTableProps {
  users: User[];
  onEdit: (user: User) => void;
}

const UserTable: React.FC<UserTableProps> = ({ users, onEdit }) => {
 
  const COLUMNS = [
    {
      label: "User",
      render: (u: User) => (
        <div className="flex items-center">
          <div className="h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
            {u.name.charAt(0).toUpperCase()}
          </div>
          <div className="ml-4 text-sm font-medium text-gray-900">
            {u.name}
          </div>
        </div>
      ),
    },

    {
      label: "Contact",
      render: (u: User) => (
        <div>
          <div className="text-sm text-gray-900">{u.email}</div>
          <div className="text-sm text-gray-500">
            {u.phone || "No phone"}
          </div>
        </div>
      ),
    },

    {
      label: "Last Borrow",
      render: (u: User) => {
        const status = u.lastBorrowStatus;
        const badge =
          status === "returned"
            ? "bg-green-100 text-green-700"
            : status === "late"
            ? "bg-red-100 text-red-700"
            : status === "issued"
            ? "bg-blue-100 text-blue-700"
            : "bg-gray-100 text-gray-500";

        return (
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge}`}>
            {status
              ? status.charAt(0).toUpperCase() + status.slice(1)
              : "Nill"}
          </span>
        );
      },
    },

    {
      label: "Reservations",
      render: (u: User) => u.reservations ?? 0,
    },

    {
      label: "Pending Fines",
      render: (u: User) => (
        <span className="text-red-600 font-semibold">
          ₹ {u.pendingFines?.toFixed(2) ?? "0.00"}
        </span>
      ),
    },

    {
      label: "Role",
      render: (u: User) => (
        <span
          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
            u.role === "librarian"
              ? "bg-purple-100 text-purple-800"
              : "bg-green-100 text-green-800"
          }`}
        >
          {u.role}
        </span>
      ),
    },

    {
      label: "Actions",
      render: (u: User) => (
        <div className="flex gap-3">
          <button
            onClick={() => onEdit(u)}
            className="text-blue-600 hover:text-blue-900"
          >
            Edit
          </button>

          <button className="text-orange-400 hover:text-red-900">
            View
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">

          {/* HEADER */}
          <thead className="bg-gray-50">
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={col.label}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          {/* BODY */}
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <tr key={user._id} className="hover:bg-gray-50">
                {COLUMNS.map((col) => (
                  <td
                    key={col.label}
                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                  >
                    {col.render(user)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>

        </table>
      </div>
    </div>
  );
};

export default UserTable;
