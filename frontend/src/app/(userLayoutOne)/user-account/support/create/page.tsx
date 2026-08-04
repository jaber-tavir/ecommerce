"use client";

import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  UploadCloud,
  FileText,
  Info,
  Save,
  XCircle,
  Paperclip,
  AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import "./../../../../tailwind.css";
import { getCookie } from "cookies-next";
import { useTheme } from "../../../hooks/useTheme";
import { useIsDark } from "../../../hooks/useIsDark";


interface FormType {
  subject: string;
  description: string;
  priority: string;
  logoFiles: File[];
  logoPreviews: string[];
}

export default function NewSupportTicket() {
  // const { darkMode } = useTheme();
  const darkMode = useIsDark();
  const router = useRouter();

  // Theme variables
  const pageBg = darkMode 
    ? "bg-gradient-to-br from-gray-900 to-[#0e1a1f]" 
    : "bg-gray-50";
  
  const containerBg = darkMode 
    ? "bg-gray-800/90 backdrop-blur-sm border-gray-700" 
    : "bg-white border-gray-200";
  
  const textPrimary = darkMode 
    ? "text-white" 
    : "text-gray-900";
  
  const textSecondary = darkMode 
    ? "text-gray-300" 
    : "text-gray-600";
  
  const textTertiary = darkMode 
    ? "text-gray-400" 
    : "text-gray-500";
  
  const borderColor = darkMode 
    ? "border-gray-700" 
    : "border-gray-300";
  
  const inputBg = darkMode 
    ? "bg-gray-700 border-gray-600" 
    : "bg-white border-gray-300";
  
  const inputText = darkMode 
    ? "text-white placeholder-gray-400" 
    : "text-gray-900 placeholder-gray-500";
  
  const buttonPrimary = darkMode 
    ? "bg-cyan-600 hover:bg-cyan-500 text-white" 
    : "bg-cyan-600 hover:bg-cyan-500 text-white";
  
  const buttonSecondary = darkMode 
    ? "border border-gray-600 hover:bg-gray-700 text-gray-200" 
    : "border border-gray-300 hover:bg-gray-100 text-gray-700";
  
  const uploadAreaBg = darkMode 
    ? "bg-gray-800/50" 
    : "bg-gray-50";

  const [submitting, setSubmitting] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormType>({
    subject: "",
    priority: "",
    description: "",
    logoFiles: [],
    logoPreviews: [],
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    if (name === "logoFiles" && e.target instanceof HTMLInputElement && e.target.files) {
      const files = Array.from(e.target.files);
      const previews = files.map((file) => URL.createObjectURL(file));

      setForm((prev) => ({
        ...prev,
        logoFiles: [...prev.logoFiles, ...files],
        logoPreviews: [...prev.logoPreviews, ...previews],
      }));
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleDeleteFile = (index: number) => {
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

    const formData = new FormData();
    formData.append("subject", form.subject);
    formData.append("priority", form.priority);
    formData.append("description", form.description);
    
    form.logoFiles.forEach((file) => {
      formData.append("logoFiles[]", file);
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

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      form.logoPreviews.forEach((preview) => {
        URL.revokeObjectURL(preview);
      });
    };
  }, [form.logoPreviews]);

  return (
    <div className={`w-full min-h-screen transition-colors duration-500 ${pageBg}`}>
      <div className="px-4 py-6 md:px-6 md:py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 md:mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <FileText className={`w-6 h-6 ${darkMode ? '' : '-600'}`} />
                </div>
                <div>
                  <h1 className={`text-2xl md:text-3xl font-bold ${textPrimary}`}>
                    New Support Ticket
                  </h1>
                  <p className={`text-sm ${textSecondary} mt-1`}>
                    Submit a new support request
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => router.back()}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-colors duration-200 ${buttonSecondary} font-medium w-full md:w-auto`}
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Support
            </button>
          </div>

          {/* Form Card */}
          <form onSubmit={handleSubmit}>
            <div className={`rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6 lg:p-8 ${containerBg} border ${borderColor}`}>
              {/* Form Header */}
              <div className="flex items-center gap-3 border-b pb-4 mb-6">
                <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <Info className={`w-5 h-5 ${darkMode ? 'text-blue-400' : 'text-blue-500'}`} />
                </div>
                <div>
                  <h2 className={`text-lg md:text-xl font-bold ${textPrimary}`}>
                    Ticket Information
                  </h2>
                  <p className={`text-sm ${textSecondary}`}>
                    All fields marked with * are required
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Subject Field */}
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>
                    Subject *
                  </label>
                  <input
                    type='text'
                    placeholder="Enter ticket subject"
                    name='subject'
                    className={`w-full rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-cyan-500' : 'focus:ring-cyan-500 border border-[#ff9900]'}`}
                    value={form.subject}
                    required
                    onChange={handleChange}
                    disabled={submitting}
                  />
                </div>

                {/* Priority Field */}
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>
                    Priority *
                  </label>
                  <select
                    className={`w-full rounded-lg px-4 py-3 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-cyan-500' : 'focus:ring-cyan-500 border border-[#ff9900]'}`}
                    value={form.priority}
                    required
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        priority: e.target.value,
                      }))
                    }
                    disabled={submitting}
                  >
                    <option value="" disabled>Select Priority</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                {/* Description Field */}
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>
                    Description *
                  </label>
                  <textarea
                    name='description'
                    rows={5}
                    className={`w-full rounded-lg px-4 py-3 resize-none focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-cyan-500' : 'focus:ring-cyan-500 border border-[#ff9900]'}`}
                    placeholder="Describe your issue in detail..."
                    value={form.description}
                    required
                    onChange={handleChange}
                    disabled={submitting}
                  />
                </div>

                {/* Attachments Section */}
                <div>
                  <label className={`block text-sm font-medium ${textPrimary} mb-2`}>
                    Attachments
                  </label>
                  
                  {/* File Previews */}
                  {form.logoPreviews.length > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className={`text-sm ${textSecondary}`}>
                          {form.logoPreviews.length} file(s) selected
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setForm(prev => ({ ...prev, logoFiles: [], logoPreviews: [] }));
                            if (logoInputRef.current) logoInputRef.current.value = "";
                          }}
                          className={`text-xs ${darkMode ? 'text-red-400 hover:text-red-300' : 'text-red-600 hover:text-red-700'} transition-colors`}
                        >
                          Remove all
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {form.logoPreviews.map((preview, index) => (
                          <div key={index} className="relative group">
                            <div className={`aspect-square rounded-lg overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                              <img
                                src={preview}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteFile(index)}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                            >
                              <XCircle size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Upload Area */}
                  <div className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors duration-200 ${borderColor} hover:border-[#ff9900]`}>
                    <UploadCloud className={`w-10 h-10 mx-auto mb-3 ${textTertiary}`} />
                    <p className={`text-sm ${textSecondary} mb-2`}>
                      Click to upload files or drag and drop
                    </p>
                    <p className={`text-xs ${textTertiary} mb-4`}>
                      Supported: Images, PDF, DOC, TXT (Max 10MB each)
                    </p>
                    <input
                      type='file'
                      name='logoFiles'
                      className={`w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium ${darkMode ? 'file:bg-gray-700 file:text-gray-200' : 'file:bg-gray-200 file:text-gray-700'} file:cursor-pointer cursor-pointer`}
                      accept='image/*,.pdf,.doc,.docx,.txt'
                      multiple
                      onChange={handleChange}
                      ref={logoInputRef}
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Help Text */}
                {/* <div className={`p-4 rounded-lg ${uploadAreaBg} border ${borderColor}`}>
                  <div className="flex items-start gap-3">
                    <AlertCircle className={`w-5 h-5 ${darkMode ? 'text-blue-400' : 'text-blue-500'} mt-0.5 flex-shrink-0`} />
                    <div>
                      <p className={`text-sm ${textPrimary} font-medium mb-1`}>
                        Tips for better support
                      </p>
                      <ul className={`text-xs ${textSecondary} space-y-1`}>
                        <li>• Be specific about your issue</li>
                        <li>• Include error messages if any</li>
                        <li>• Attach relevant screenshots or files</li>
                        <li>• Mention steps to reproduce the issue</li>
                      </ul>
                    </div>
                  </div>
                </div> */}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-700/30 dark:border-gray-300/30">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-colors duration-200 ${buttonSecondary} font-medium`}
                    disabled={submitting}
                  >
                    <XCircle className="w-4 h-4" />
                    Cancel
                  </button>

                  <button 
                    type="submit" 
                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-all duration-200 ${buttonPrimary} font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed`}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Submit Ticket
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}