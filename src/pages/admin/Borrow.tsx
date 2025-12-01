import React, { useState, useEffect } from "react";

import { BorrowListSchema } from "../../validation/borrowBookSchema";
import type {
  Borrow,
  IssueBookDTO,
  BorrowUser,
  BorrowBook,
} from "../../validation/borrowBookSchema";

import { api, getAxiosErrorMessage } from "../../congif/api";
import { toast } from "react-toastify";

import BorrowTableRow from "../../components/admin/borrows/BorrowTableRow";
import IssueBookModal from "../../components/admin/borrows/IssueBookModal";
import FinePaymentModal from "../../components/common/FinePaymentModal";

import { LoadingOverlay } from "../../components/common/LoadingOverlay";
import { GlobalError } from "../../components/common/GlobalError";

interface RawBook {
  _id: string;
  title: string;
  author: string;
  availableCopies: number;
  [key: string]: unknown;
}

interface RawUser {
  _id: string;
  name: string;
  email: string;
  [key: string]: unknown;
}

const Borrows: React.FC = () => {
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [users, setUsers] = useState<BorrowUser[]>([]);
  const [books, setBooks] = useState<BorrowBook[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showIssueForm, setShowIssueForm] = useState(false);

  const [userSearch, setUserSearch] = useState("");
  const [bookSearch, setBookSearch] = useState("");

  const [showFineModal, setShowFineModal] = useState(false);
  const [selectedBorrow, setSelectedBorrow] = useState<Borrow | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<
    "cash" | "card" | "online"
  >("cash");

  useEffect(() => {
    loadPageData();
  }, []);

  // -----------------------------------------------------
  //  OPTIMIZED: Single-pass transformation for books/users
  // -----------------------------------------------------
  const loadPageData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [b1, b2, b3] = await Promise.all([
        api.get("/borrows/history"),
        api.get("/users"),
        api.get("/books/all"),
      ]);

      // Parse borrow list
      const parsed = BorrowListSchema.parse(b1.data.borrowDetails);
      setBorrows(parsed);

      // --- USERS ---
      const rawUsers = b2.data as RawUser[];
      const mappedUsers: BorrowUser[] = rawUsers.map((u) => ({
        _id: u._id,
        name: u.name,
        email: u.email,
      }));
      setUsers(mappedUsers);

      // --- BOOKS (ONE PASS ONLY) ---
      const rawBooks = b3.data as RawBook[];

      const mappedBooks: BorrowBook[] = [];
      for (const b of rawBooks) {
        if (b.availableCopies > 0) {
          mappedBooks.push({
            _id: b._id,
            title: b.title,
            author: b.author,
          });
        }
      }

      setBooks(mappedBooks);
    } catch (err: unknown) {
      setError(getAxiosErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------------------
  // ISSUE BOOK
  // -----------------------------------------------------
  const handleIssueBook = async (data: IssueBookDTO) => {
    try {
      await api.post("/borrows", data);
      toast.success("Book issued successfully");
      setShowIssueForm(false);
      loadPageData();
    } catch (err: unknown) {
      toast.error(getAxiosErrorMessage(err));
    }
  };
  // -----------------------------------------------------
  // RETURN BOOK / PAYMENT
  // -----------------------------------------------------
  const handleReturnBook = (borrow: Borrow) => {
    if (borrow.fine > 0) {
      setSelectedBorrow(borrow);
      setShowFineModal(true);
    } else {
      updateBorrowReturn(borrow._id);
    }
  };

  const updateBorrowReturn = async (borrowId: string) => {
    try {
      await api.patch(`/borrows/${borrowId}`, { status: "returned" });
      toast.success("Book returned");
      loadPageData();
    } catch (err: unknown) {
      toast.error(getAxiosErrorMessage(err));
    }
  };

  const handleFinePayment = async () => {
    if (!selectedBorrow) return;

    try {
      await api.post("/fines/pay-fine", {
        borrowId: selectedBorrow._id,
        amount: selectedBorrow.fine,
        method: paymentMethod,
      });
      toast.success("Fine paid successfully");
      setShowFineModal(false);
      loadPageData();
    } catch (err: unknown) {
      toast.error(getAxiosErrorMessage(err));
    }
  };

  // -----------------------------------------------------
  // SEARCH
  // -----------------------------------------------------
  const handleUserSearch = async (q: string) => {
    setUserSearch(q);
    if (!q.trim()) return setUsers([]);

    try {
      const { data } = await api.get(`/users/search?name=${q}`);
      setUsers(data);
    } catch (err) {
      toast.error(getAxiosErrorMessage(err)); // ⭐
    }
  };

  const handleBookSearch = async (q: string) => {
    setBookSearch(q);
    if (!q.trim()) return setBooks([]);

    try {
      const { data } = await api.get(`/books/search?title=${q}`);
      setBooks(data);
    } catch (err) {
      toast.error(getAxiosErrorMessage(err)); // ⭐
    }
  };

  if (error) return <GlobalError message={error} onRetry={loadPageData} />;
  const column = [
    "User",
    "Book",
    "Issued",
    "Due",
    "Returned",
    "Status",
    "Fine",
    "Action",
  ] as const;

  return (
    <div className="space-y-6 relative">
      {loading && <LoadingOverlay />}

      <div className="flex justify-between items-center">
        <p className="text-gray-600">Manage Borrow Records</p>
        <button
          onClick={() => setShowIssueForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Issue Book
        </button>
      </div>

      {/* Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {column.map((col) => {
                return (
                  <th key={col} className="px-6 py-3 text-left text-xs">
                    {col}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="bg-white divide-y divide-gray-200">
            {borrows.map((b) => (
              <BorrowTableRow
                key={b._id}
                borrow={b}
                onReturn={handleReturnBook}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Issue Book Modal */}
      <IssueBookModal
        isOpen={showIssueForm}
        users={users}
        books={books}
        userSearch={userSearch}
        bookSearch={bookSearch}
        onClose={() => {
          setShowIssueForm(false);
          setBookSearch("");
          setUserSearch("");
        }}
        onSubmit={handleIssueBook}
        onUserSearch={handleUserSearch}
        onBookSearch={handleBookSearch}
        onSelectUser={(u) => {
          setUserSearch(`${u.name} (${u.email})`);
          setUsers([]);
        }}
        onSelectBook={(b) => {
          setBookSearch(`${b.title} — ${b.author}`);
          setBooks([]);
        }}
      />

      {/* Fine Modal */}
      <FinePaymentModal
        isOpen={showFineModal}
        borrow={selectedBorrow}
        role="admin"
        method={paymentMethod}
        onClose={() => setShowFineModal(false)}
        onPay={handleFinePayment}
        onMethodChange={(m) => setPaymentMethod(m)}
      />
    </div>
  );
};

export default Borrows;
