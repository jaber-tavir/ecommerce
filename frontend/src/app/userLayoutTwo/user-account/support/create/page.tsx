"use client";

import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  UploadCloud,
  FileText,
  Info,
  Save,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import "./../../../../tailwind.css";
import { getCookie } from "cookies-next";
interface FormType {
  subject: string | null;
  description: string | null;
  priority: string | null;
  logoFiles: File | null;
  logoPreviews: string | null;
}
export default function NewSupportTicket() {
  const router = useRouter();

  const [submitting, setSubmitting] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormType>({
    subject: "",
    priority: "",
    description: "",
    logoFiles: null as File | null,
    logoPreviews: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, files } = e.target as HTMLInputElement;

    if (files && files.length > 0) {
      const files = Array.from(e.target.files);
      const previews = files.map((file) => URL.createObjectURL(file));

      setForm((prev) => ({
        ...prev,
        logoFiles: files,
        logoPreviews: previews,
      }));
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleDeleteFile = (index) => {
    setForm((prev) => {
      const removedPreview = prev.logoPreviews[index];
      if (removedPreview) URL.revokeObjectURL(removedPreview); // cleanup memory

      const newPreviews = prev.logoPreviews.filter((_, i) => i !== index);
      const newFiles = prev.logoFiles.filter((_, i) => i !== index);

      // recreate a new FileList for the input field
      const dataTransfer = new DataTransfer();
      newFiles.forEach((file) => dataTransfer.items.add(file));
      if (logoInputRef.current) logoInputRef.current.files = dataTransfer.files;

      return { ...prev, logoPreviews: newPreviews, logoFiles: newFiles };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    console.log("SADf");

    const formData = new FormData();
    Object.keys(form).forEach((key) => {
      const value = form[key as keyof FormType];
      if (value instanceof File) {
        formData.append(key, value);
      }
      else if (Array.isArray(value) && value.length && value[0] instanceof File) {
        value.forEach((file) => formData.append(key, file));
      }
      else if (!key.toLowerCase().includes("preview")) {
        formData.append(key, value ?? "");
      }
    });

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tickets`,
        {
          method: "POST",
          body: formData,
          headers: {
            Authorization: `Bearer ${getCookie("token")}`,
          },
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(`${data.message}`);

      setSubmitting(false);
      if (logoInputRef.current) logoInputRef.current.value = "";

      toast.success(data.message);
      router.replace("/user-account/support");
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 p-6">

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <FileText className="text-yellow-500 w-6 h-6" />
            New Support Ticket
          </h1>
          <p className="text-gray-500 text-sm">add new ticket information</p>
        </div>

        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 border border-blue-500 text-blue-600 px-4 py-2 rounded-full hover:bg-blue-50 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Support
        </button>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="max-w-4xl mx-auto bg-white shadow rounded-lg p-8">
          <div className="flex items-center gap-2 border-b pb-3 mb-6">
            <Info className="text-blue-500 w-5 h-5" />
            <h2 className="text-lg font-semibold">Basic Information</h2>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-gray-700 mb-1">Subject *</label>
              <input
                type='text'
                placeholder={`Enter Subject`}
                name='subject'
                className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring focus:ring-blue-200"
                value={form.subject ?? ""}
                required
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Priority *</label>

              <select
                className="w-full border rounded-md px-3 py-2 bg-white focus:outline-none focus:ring focus:ring-blue-200"
                value={form.priority}
                required
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    priority: e.target.value,
                  }))
                }
              >
                <option value="" disabled>Select Priority</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Description *</label>
              <textarea
                name='description'
                rows={4}
                className="w-full border rounded-md px-3 py-2 resize-none focus:outline-none focus:ring focus:ring-blue-200"
                placeholder='Enter Description'
                value={form.description ?? ""}
                required
                onChange={handleChange}></textarea>

            </div>

            <div>
              <label className="block text-gray-700 mb-1">Attachment</label>

              <div className="border-2 border-dashed rounded-lg h-40 flex flex-col items-center justify-center text-gray-500 mb-3 cursor-pointer">
                <UploadCloud className="w-10 h-10 mb-2" />
                <p className="text-sm">Click to upload new attachments</p>
              </div>
              <input
                type='file'
                name='logo'
                className="block border rounded px-3 py-2 w-full"
                accept='image/*'
                multiple
                onChange={handleChange}
                ref={logoInputRef}
              />
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => router.back()}
                className="border px-5 py-2 rounded-md hover:bg-gray-100 transition flex items-center gap-2"
              >
                <XCircle className="w-4 h-4" />
                Cancel
              </button>

              <button type="submit" className="bg-[#ff9900] text-white px-6 py-2 rounded-md transition flex items-center gap-2">
                <Save className="w-4 h-4" />
                Save
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
