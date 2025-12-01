import React, { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { BookFormSchema } from "../../validation/bookSchema";
import type { BookFormDTO } from "../../validation/bookSchema";

import Textnput from "../formReuse/TextInput";
import TextArea from "../formReuse/TextArea";

interface BookFormProps {
  defaultValues: BookFormDTO;
  editingBook: boolean;
  onSubmit: (data: BookFormDTO) => void;
  onCancel: () => void;
}
type FieldConfig = {
  name: keyof BookFormDTO;
  label: string;
  type?: string;
};

const BookForm: React.FC<BookFormProps> = ({
  defaultValues,
  editingBook,
  onSubmit,
  onCancel,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<BookFormDTO>({
    defaultValues,
    resolver: zodResolver(BookFormSchema),
  });

  const totalCopies = useWatch({ control, name: "totalCopies" });

  /* Reset form on defaultValues change */
  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  /* Auto-set availableCopies only when creating */
  useEffect(() => {
    if (!editingBook && typeof totalCopies === "number") {
      setValue("availableCopies", totalCopies);
    }
  }, [totalCopies, editingBook, setValue]);

  /* List of grouped fields */
  const FIELD_GROUPS: { label: string; fields: FieldConfig[] }[] = [
    {
      label: "Basic Info",
      fields: [
        { name: "title", label: "Title" },
        { name: "author", label: "Author" },
      ],
    },
    {
      label: "Publication",
      fields: [
        { name: "publisher", label: "Publisher" },
        { name: "genre", label: "Genre" },
      ],
    },
    {
      label: "Inventory",
      fields: [
        {
          name: "publicationYear",
          label: "Publication Year",
          type: "number",
        },
        {
          name: "totalCopies",
          label: "Total Copies",
          type: "number",
        },
      ],
    },
  ] as const;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center p-6 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg w-full max-w-2xl shadow-xl max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="bg-blue-600 px-6 py-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold text-white">
            {editingBook ? "Edit Book" : "Add New Book"}
          </h2>
          <button onClick={onCancel} className="text-white text-2xl">
            ×
          </button>
        </div>

        {/* FORM */}
        <div className="p-6 overflow-y-auto">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Dynamic Field Rendering */}
            {FIELD_GROUPS.map((group, gi) => (
              <div key={gi} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {group.fields.map((f) => (
                  <Textnput
                    key={f.name}
                    label={f.label}
                    type={f.type ?? "text"}
                    register={register(f.name as keyof BookFormDTO)}
                    error={errors[f.name as keyof BookFormDTO]}
                  />
                ))}
              </div>
            ))}

            {/* ISBN – only for new books */}
            {!editingBook && (
              <Textnput
                label="ISBN"
                register={register("isbn")}
                readOnly
                error={errors.isbn}
              />
            )}

            {/* Available Copies – only create */}
            {!editingBook && (
              <Textnput
                label="Available Copies"
                type="number"
                register={register("availableCopies", { valueAsNumber: true })}
                readOnly
                error={errors.availableCopies}
              />
            )}

            {/* Shelf */}
            <Textnput
              label="Shelf Location"
              register={register("shelfLocation")}
              error={errors.shelfLocation}
            />

            {/* Summary */}
            <TextArea
              label="Summary"
              rows={3}
              register={register("summary")}
              error={errors.summary}
            />

            {/* BUTTONS */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="border px-4 py-2 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                {editingBook ? "Update" : "Add Book"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookForm;
