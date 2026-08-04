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
  Download
} from "lucide-react";

import AvatarImage from "@/components/AvatarImage";
import { getSocket } from "@/lib/socket";

import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function SupportTicketDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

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
    <div className="min-h-screen p-6 bg-gray-50">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-5">
        <div>
          {loading ? (
            <Skeleton width={200} height={25} />
          ) : (
            <h1 className="text-xl font-bold">Support Ticket Details</h1>
          )}

          <p className="text-gray-500 text-sm">
            {loading ? (
              <Skeleton width={170} />
            ) : (
              <>ID: {ticket?.code} • Status: {status} • Priority: {priority}</>
            )}
          </p>
        </div>

        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      {/* CARD */}
      <div className="bg-white p-6 shadow rounded-xl">

        {/* Subject */}
        <div className="border-b pb-4 mb-4">
          {loading ? (
            <>
              <Skeleton height={20} width={250} />
              <Skeleton height={14} />
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold">
                Subject: {ticket?.subject}
              </h2>
              <p className="text-gray-600 mt-1">
                Description: {ticket?.details}
              </p>
            </>
          )}
        </div>

        {/* PRIORITY + STATUS */}
        {loading ? (
          <Skeleton height={80} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-sm font-medium">Priority</label>
              <input
                value={priority}
                disabled
                className="w-full mt-1 px-3 py-2 border rounded-lg bg-gray-100"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Status</label>
              <input
                value={status}
                disabled
                className="w-full mt-1 px-3 py-2 border rounded-lg bg-gray-100"
              />
            </div>
          </div>
        )}

        {/* HISTORY */}
        <h3 className="font-semibold mb-3">Ticket History</h3>

        <div
          ref={containerRef}
          className="border rounded-lg p-4 h-80 overflow-y-auto bg-gray-50"
        >
          {loading ? (
            <>
              <Skeleton height={60} />
              <Skeleton height={60} />
              <Skeleton height={60} />
            </>
          ) : (
            <>
              {/* ORIGINAL TICKET */}
              <div className="flex justify-end mb-4">
                <div className="text-right">
                  <p className="text-gray-500 text-sm mb-1">
                    {ticket?.user?.name}
                    <br />
                    {formatDateTime(ticket?.created_at)}
                  </p>

                  <p className="bg-blue-100 p-3 rounded-xl inline-block">
                    {ticket?.details}
                  </p>

               <div className="mt-2 xflex xflex-wrap gap-2">
                  {ticket?.files &&
                    JSON.parse(ticket.files)?.map((file, i) => (
                      <a
                        key={i}
                        href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${file}`}
                        download
                        target="_blank"
                        className="inline-flex items-center text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                      >
                        <Download size={16} className="text-gray-600" />
                        {file}
                      </a>
                    ))}
                </div>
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
                    width={50}
                    height={50}
                    alt={ticket?.user?.name}
                    className="rounded-full w-12 h-12 object-cover"
                  />
                </div>
              </div>

              {/* REPLIES */}
              {history.map((item, index) => (
                <li
                  key={index}
                  className="list-none px-0 py-3 border-b border-gray-200 last:border-none"
                >
                  <div
                    className={`flex items-start gap-3 ${
                      ticket?.user_id === item.user_id
                        ? "justify-end"
                        : ""
                    }`}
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
                        width={50}
                        height={50}
                        alt={item?.user?.name}
                        className="rounded-full w-12 h-12 object-cover"
                      />
                    )}

                    {/* message area */}
                    <div
                      className={`flex-1 ${
                        ticket?.user_id === item.user_id ? "text-right" : ""
                      }`}
                    >
                      <span className="font-semibold text-gray-600">
                        {item?.user?.name}
                      </span>
                      <p className="text-gray-400 text-xs">
                        {formatDateTime(item?.created_at)}
                      </p>

                      <p className="mt-2 text-gray-700 whitespace-pre-line">
                        {item?.reply}
                      </p>

                      <div className="mt-2 xflex xflex-wrap gap-2">
                        {item.files &&
                          JSON.parse(item.files)?.map((file, i) => (
                            <a
                              key={i}
                              href={`${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${file}`}
                              download
                              target="_blank"
                              className="inline-flex items-center text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                            >
                              <Download size={16} className="text-gray-600" />
                              {file}
                            </a>
                          ))}
                      </div>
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
                        width={50}
                        height={50}
                        alt={item?.user?.name}
                        className="rounded-full w-12 h-12 object-cover"
                      />
                    )}
                  </div>
                </li>
              ))}
            </>
          )}
        </div>

        {/* REPLY BOX */}
        {!loading && status !== "closed" && (
          <>
            <h3 className="font-semibold mt-6 mb-2">Reply</h3>

            <textarea
              rows={4}
              value={form.reply}
              onChange={(e) =>
                setForm({ ...form, reply: e.target.value })
              }
              className="w-full border rounded-lg p-3 focus:ring focus:ring-blue-200"
              placeholder="Write your reply..."
            />

            {/* Attachments */}
            <div className="mt-3">
              <label className="font-medium text-sm">Attachment</label>

              <div className="border-2 border-dashed rounded-lg p-6 text-center mt-2 bg-white">
                {form.logoPreviews.length > 0 ? (
                  <div className="flex flex-wrap gap-4 justify-center">
                    {form.logoPreviews?.map((src, index) => (
                      <div key={index} className="relative">
                        <img
                          src={src}
                          className="w-20 h-20 object-cover rounded-xl shadow"
                        />
                        <button
                          onClick={() => handleDeleteFile(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <CloudUpload
                      size={42}
                      className="text-gray-400 mb-2"
                    />
                    <p className="text-gray-500 text-sm">
                      Click to upload attachments
                    </p>
                  </div>
                )}

                <input
                  type="file"
                  multiple
                  ref={logoInputRef}
                  onChange={handleChange}
                  className="mt-4 w-full border p-2 rounded-lg"
                />
              </div>
            </div>

            <button
              onClick={handleSubmit}
              className="mt-4 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
            >
              {loading ? "Sending..." : <><Save size={16} /> Send Reply</>}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
