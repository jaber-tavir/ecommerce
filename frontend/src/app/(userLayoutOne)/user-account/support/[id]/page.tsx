"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { getCookie } from "cookies-next";
import { toast } from "react-toastify";
import "./../../../../tailwind.css";
import {
  CloudUpload,
  X,
  Save,
  ArrowLeft,
  Download,
  MessageSquare,
  Clock,
  AlertCircle,
  Paperclip,
  Send
} from "lucide-react";

import AvatarImage from "../../../../../components/AvatarImage";
import { getSocket } from "../../../../../lib/socket";
// import { useTheme } from "../../hooks/useTheme";

import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useTheme } from "../../../hooks/useTheme";
import { useIsDark } from "../../../hooks/useIsDark";

export default function SupportTicketDetailPage() {
  // const { darkMode } = useTheme();
  const darkMode = useIsDark();
  
  const router = useRouter();
  const params = useParams();
  const { id } = params;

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
    : "bg-gray-100 border-gray-300";
  
  const inputText = darkMode 
    ? "text-white placeholder-gray-400" 
    : "text-gray-900 placeholder-gray-500";
  
  const messageBg = darkMode 
    ? "bg-cyan-900/30" 
    : "bg-cyan-100";
  
  const otherMessageBg = darkMode 
    ? "bg-gray-700/50" 
    : "bg-gray-100";
  
  const scrollAreaBg = darkMode 
    ? "bg-gray-900/50" 
    : "bg-gray-50";
  
  const buttonPrimary = darkMode 
    ? "bg-cyan-600 hover:bg-cyan-700" 
    : "bg-cyan-600 hover:bg-cyan-700";
  
  const buttonSecondary = darkMode 
    ? "bg-gray-700 hover:bg-gray-600" 
    : "bg-gray-200 hover:bg-gray-300";
  
  const fileAttachmentBg = darkMode 
    ? "bg-gray-700/50" 
    : "bg-gray-100";

  const [loading, setLoading] = useState(true);
  const [ticket, setTicket] = useState();
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const logoInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({
    reply: "",
    logoFiles: [],
    logoPreviews: []
  });

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [history]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on("ticketReplyAdded", (newReply) => {
      if (newReply.ticket_id === ticket?.id) {
        setHistory((prev) => [...prev, newReply]);
        setStatus(newReply?.ticket?.status || ticket?.status);
      }
    });

    return () => socket.off("ticketReplyAdded");
  }, [ticket?.id]);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/tickets/${id}`,
          {
            headers: { Authorization: `Bearer ${getCookie("token")}` }
          }
        );
        const data = await res.json();
        setTicket(data);
        setStatus(data.status);
        setPriority(data.priority);
        setHistory(data.ticketReplies);
      } catch (err) {
        toast.error("Error loading ticket");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleChange = (e) => {
    const { files } = e.target;
    if (files && files.length > 0) {
      const fileArr = [...files];
      const previews = fileArr?.map((f) => URL.createObjectURL(f));
      setForm({
        ...form,
        logoFiles: fileArr,
        logoPreviews: previews
      });
    }
  };

  const handleDeleteFile = (index) => {
    const previews = form.logoPreviews.filter((_, i) => i !== index);
    const files = form.logoFiles.filter((_, i) => i !== index);
    setForm({ ...form, logoFiles: files, logoPreviews: previews });
  };

  function formatDateTime(iso) {
    const d = new Date(iso);
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  }

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'open': return darkMode ? 'text-green-400' : 'text-green-600';
      case 'closed': return darkMode ? 'text-red-400' : 'text-red-600';
      case 'pending': return darkMode ? 'text-yellow-400' : 'text-yellow-600';
      case 'in_progress': return darkMode ? 'text-cyan-400' : 'text-cyan-600';
      default: return textPrimary;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high': return darkMode ? 'text-red-400' : 'text-red-600';
      case 'medium': return darkMode ? 'text-yellow-400' : 'text-yellow-600';
      case 'low': return darkMode ? 'text-green-400' : 'text-green-600';
      default: return textPrimary;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.reply && form.logoFiles.length === 0) {
      toast.error("Type a reply or upload a file");
      return;
    }

    const fd = new FormData();
    fd.append("reply", form.reply);

    form.logoFiles.forEach((file) => fd.append("logoFiles[]", file));

    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tickets/${id}`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${getCookie("token")}` },
          body: fd
        }
      );

      if (!res.ok) throw new Error();
      toast.success("Reply sent");

      setForm({ reply: "", logoFiles: [], logoPreviews: [] });
      if (logoInputRef.current) logoInputRef.current.value = "";
    } catch (err) {
      toast.error("Error sending reply");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${pageBg}`}>
      <div className="px-4 py-6 md:p-6">
        <div className="max-w-6xl mx-auto">
          {/* HEADER */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              {loading ? (
                <SkeletonTheme baseColor={darkMode ? "#374151" : "#e4e4e4"} highlightColor={darkMode ? "#4b5563" : "#f7f7f7"}>
                  <Skeleton width={200} height={25} />
                  <Skeleton width={170} height={16} className="mt-2" />
                </SkeletonTheme>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                      <MessageSquare className={`w-6 h-6 ${darkMode ? 'text-cyan-400' : 'text-cyan-500'}`} />
                    </div>
                    <div>
                      <h1 className={`text-xl md:text-2xl font-bold ${textPrimary}`}>
                        Support Ticket Details
                      </h1>
                      <p className={`text-sm ${textSecondary} mt-1`}>
                        ID: {ticket?.code} • Status: <span className={`font-medium ${getStatusColor(status)}`}>{status}</span> • Priority: <span className={`font-medium ${getPriorityColor(priority)}`}>{priority}</span>
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => router.back()}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-colors duration-200 ${buttonSecondary} ${textPrimary} font-medium w-full md:w-auto`}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>

          {/* MAIN CARD */}
          <div className={`p-4 md:p-6 rounded-xl shadow ${containerBg} border ${borderColor}`}>
            {/* Subject */}
            <div className="border-b pb-4 mb-6">
              {loading ? (
                <SkeletonTheme baseColor={darkMode ? "#374151" : "#e4e4e4"} highlightColor={darkMode ? "#4b5563" : "#f7f7f7"}>
                  <Skeleton height={20} width={250} />
                  <Skeleton height={14} className="mt-2" />
                </SkeletonTheme>
              ) : (
                <>
                  <h2 className={`text-lg md:text-xl font-semibold ${textPrimary}`}>
                    Subject: {ticket?.subject}
                  </h2>
                  <p className={`mt-1 ${textSecondary}`}>
                    Description: {ticket?.details}
                  </p>
                </>
              )}
            </div>

            {/* PRIORITY + STATUS */}
            {loading ? (
              <SkeletonTheme baseColor={darkMode ? "#374151" : "#e4e4e4"} highlightColor={darkMode ? "#4b5563" : "#f7f7f7"}>
                <Skeleton height={80} className="mb-6" />
              </SkeletonTheme>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6">
                <div>
                  <label className={`text-sm font-medium ${textSecondary}`}>Priority</label>
                  <input
                    value={priority}
                    disabled
                    className={`w-full mt-1 px-3 py-2 rounded-lg ${inputBg} ${inputText} border ${borderColor}`}
                  />
                </div>

                <div>
                  <label className={`text-sm font-medium ${textSecondary}`}>Status</label>
                  <input
                    value={status}
                    disabled
                    className={`w-full mt-1 px-3 py-2 rounded-lg ${inputBg} ${inputText} border ${borderColor}`}
                  />
                </div>
              </div>
            )}

            {/* HISTORY */}
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Clock className={`w-5 h-5 ${darkMode ? 'text-cyan-400' : 'text-cyan-500'}`} />
                <h3 className={`font-semibold ${textPrimary}`}>Ticket History</h3>
              </div>

              <div
                ref={containerRef}
                className={`border rounded-lg p-4 h-80 md:h-96 overflow-y-auto custom-scrollbar ${scrollAreaBg} ${borderColor}`}
              >
                {loading ? (
                  <SkeletonTheme baseColor={darkMode ? "#374151" : "#e4e4e4"} highlightColor={darkMode ? "#4b5563" : "#f7f7f7"}>
                    <div className="space-y-6">
                      <Skeleton height={60} />
                      <Skeleton height={60} />
                      <Skeleton height={60} />
                    </div>
                  </SkeletonTheme>
                ) : (
                  <>
                    {/* ORIGINAL TICKET */}
                    <div className="flex justify-end mb-6">
                      <div className="text-right max-w-[85%] md:max-w-[75%]">
                        <div className="flex items-center justify-end gap-2 mb-1">
                          <span className={`font-semibold text-sm ${textSecondary}`}>
                            {ticket?.user?.name}
                          </span>
                          <span className={`text-xs ${textTertiary}`}>
                            {formatDateTime(ticket?.created_at)}
                          </span>
                        </div>

                        <div className={`p-3 md:p-4 rounded-xl ${messageBg} inline-block`}>
                          <p className={`text-sm md:text-base ${darkMode ? 'text-gray-200' : 'text-gray-800'} whitespace-pre-line`}>
                            {ticket?.details}
                          </p>
                        </div>

                        {ticket?.files && JSON.parse(ticket.files)?.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2 justify-end">
                            {JSON.parse(ticket.files)?.map((file, i) => (
                              <a
                                key={i}
                                href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${file}`}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg ${fileAttachmentBg} ${textSecondary} hover:opacity-80 transition-opacity`}
                              >
                                <Download size={12} />
                                {file.split('/').pop()}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* AVATAR original message */}
                      <div className="ml-3">
                        <AvatarImage
                          src={
                            ticket?.user?.photo
                              ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${ticket?.user?.photo}`
                              : "/assets/img/placeholder.jpg"
                          }
                          fallbackSrc="/assets/img/placeholder.jpg"
                          width={48}
                          height={48}
                          alt={ticket?.user?.name}
                          className="rounded-full w-10 h-10 md:w-12 md:h-12 object-cover"
                        />
                      </div>
                    </div>

                    {/* REPLIES */}
                    {history.map((item, index) => (
                      <div
                        key={index}
                        className={`py-4 ${index !== history.length - 1 ? `border-b ${borderColor}` : ''}`}
                      >
                        <div
                          className={`flex items-start gap-3 ${ticket?.user_id === item.user_id ? "justify-end" : ""}`}
                        >
                          {/* LEFT AVATAR */}
                          {ticket?.user_id !== item.user_id && (
                            <AvatarImage
                              src={
                                item?.user?.photo
                                  ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item?.user?.photo}`
                                  : "/assets/img/placeholder.jpg"
                              }
                              fallbackSrc="/assets/img/placeholder.jpg"
                              width={48}
                              height={48}
                              alt={item?.user?.name}
                              className="rounded-full w-10 h-10 md:w-12 md:h-12 object-cover flex-shrink-0"
                            />
                          )}

                          {/* message area */}
                          <div
                            className={`flex-1 ${ticket?.user_id === item.user_id ? "text-right" : ""}`}
                          >
                            <div className={`flex items-center ${ticket?.user_id === item.user_id ? 'justify-end' : 'justify-between'} mb-1`}>
                              <span className={`font-semibold text-sm ${textSecondary}`}>
                                {item?.user?.name}
                              </span>
                              <span className={`text-xs ${textTertiary}`}>
                                {formatDateTime(item?.created_at)}
                              </span>
                            </div>

                            <div className={`p-3 md:p-4 rounded-xl ${ticket?.user_id === item.user_id ? messageBg : otherMessageBg} inline-block max-w-full`}>
                              <p className={`text-sm md:text-base ${darkMode ? 'text-gray-200' : 'text-gray-800'} whitespace-pre-line`}>
                                {item?.reply}
                              </p>
                            </div>

                            {item.files && JSON.parse(item.files)?.length > 0 && (
                              <div className={`mt-3 flex flex-wrap gap-2 ${ticket?.user_id === item.user_id ? 'justify-end' : ''}`}>
                                {JSON.parse(item.files)?.map((file, i) => (
                                  <a
                                    key={i}
                                    href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${file}`}
                                    download
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg ${fileAttachmentBg} ${textSecondary} hover:opacity-80 transition-opacity`}
                                  >
                                    <Download size={12} />
                                    {file.split('/').pop()}
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* RIGHT AVATAR */}
                          {ticket?.user_id === item.user_id && (
                            <AvatarImage
                              src={
                                item?.user?.photo
                                  ? `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${item?.user?.photo}`
                                  : "/assets/img/placeholder.jpg"
                              }
                              fallbackSrc="/assets/img/placeholder.jpg"
                              width={48}
                              height={48}
                              alt={item?.user?.name}
                              className="rounded-full w-10 h-10 md:w-12 md:h-12 object-cover flex-shrink-0"
                            />
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* REPLY BOX */}
            {!loading && status !== "closed" && (
              <div className="mt-8">
                <div className="flex items-center gap-2 mb-4">
                  <Send className={`w-5 h-5 ${darkMode ? 'text-cyan-400' : 'text-cyan-500'}`} />
                  <h3 className={`font-semibold ${textPrimary}`}>Reply</h3>
                </div>

                <form onSubmit={handleSubmit}>
                  <textarea
                    rows={4}
                    value={form.reply}
                    onChange={(e) =>
                      setForm({ ...form, reply: e.target.value })
                    }
                    className={`w-full border rounded-lg p-3 md:p-4 focus:outline-none focus:ring-2 transition-all duration-200 ${inputBg} ${inputText} ${darkMode ? 'focus:ring-cyan-500' : 'focus:ring-cyan-200'}`}
                    placeholder="Write your reply..."
                    disabled={loading}
                  />

                  {/* Attachments */}
                  <div className="mt-4">
                    <label className={`font-medium text-sm ${textPrimary} mb-2 block`}>
                      Attachment
                    </label>

                    <div className={`border-2 border-dashed rounded-lg p-4 md:p-6 text-center mt-2 ${containerBg}`}>
                      {form.logoPreviews.length > 0 ? (
                        <>
                          <div className="flex flex-wrap gap-3 md:gap-4 justify-center mb-4">
                            {form.logoPreviews?.map((src, index) => (
                              <div key={index} className="relative group">
                                <img
                                  src={src}
                                  alt={`Preview ${index + 1}`}
                                  className="w-16 h-16 md:w-20 md:h-20 object-cover rounded-lg shadow"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleDeleteFile(index)}
                                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                          <input
                            type="file"
                            multiple
                            ref={logoInputRef}
                            onChange={handleChange}
                            className={`w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium ${darkMode ? 'file:bg-gray-700 file:text-gray-200' : 'file:bg-gray-200 file:text-gray-700'}`}
                          />
                        </>
                      ) : (
                        <>
                          <div className="flex flex-col items-center mb-4">
                            <CloudUpload
                              size={42}
                              className={`mb-2 ${textTertiary}`}
                            />
                            <p className={`text-sm ${textSecondary}`}>
                              Click to upload attachments
                            </p>
                          </div>
                          <input
                            type="file"
                            multiple
                            ref={logoInputRef}
                            onChange={handleChange}
                            className={`w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium ${darkMode ? 'file:bg-gray-700 file:text-gray-200' : 'file:bg-gray-200 file:text-gray-700'}`}
                          />
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    onClick={handleSubmit}
                    disabled={loading}
                    className={`mt-6 flex items-center justify-center gap-2 ${buttonPrimary} text-white px-6 py-3 rounded-lg transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto`}
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Send Reply
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Ticket Closed Message */}
            {!loading && status === "closed" && (
              <div className={`mt-8 p-4 md:p-6 rounded-lg ${darkMode ? 'bg-gray-800/50' : 'bg-gray-100'} border ${borderColor} text-center`}>
                <div className={`w-12 h-12 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} flex items-center justify-center mx-auto mb-3`}>
                  <AlertCircle className={`w-6 h-6 ${textTertiary}`} />
                </div>
                <h4 className={`font-semibold ${textPrimary} mb-2`}>
                  Ticket Closed
                </h4>
                <p className={`text-sm ${textSecondary}`}>
                  This support ticket has been closed. No further replies can be sent.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}