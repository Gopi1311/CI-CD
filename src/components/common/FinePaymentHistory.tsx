import React from "react";
import type { FinePayment } from "../../validation/fineSchema";

interface FinePaymentHistoryProps {
  fines: FinePayment[];
}

const FinePaymentHistory: React.FC<FinePaymentHistoryProps> = ({ fines }) => {
  // 🔹 Reusable column configuration
  const COLUMNS = [
    {
      label: "User",
      render: (fine: FinePayment) => fine.userId?.name ?? "—",
    },
    {
      label: "Book",
      render: (fine: FinePayment) => fine.borrowId?.bookId?.title ?? "—",
    },
    {
      label: "Amount",
      render: (fine: FinePayment) => (
        <span className="font-semibold text-green-600">
          ₹{fine.amount.toFixed(2)}
        </span>
      ),
    },
    {
      label: "Method",
      render: (fine: FinePayment) => fine.method,
    },
    {
      label: "Date",
      render: (fine: FinePayment) =>
        new Date(fine.paymentDate).toLocaleDateString(),
    },
  ] as const;

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Payment History</h2>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        {fines.length > 0 ? (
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
                {fines.map((fine) => (
                  <tr key={fine._id} className="hover:bg-gray-50">
                    {COLUMNS.map((col) => (
                      <td
                        key={col.label}
                        className="px-6 py-4 text-sm text-gray-900"
                      >
                        {col.render(fine)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* EMPTY STATE */
          <div className="text-center py-8 bg-white rounded-lg">
            <div className="text-gray-400 text-6xl mb-4">💰</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No payment history
            </h3>
            <p className="text-gray-500">
              Fine payments will appear here once processed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinePaymentHistory;
