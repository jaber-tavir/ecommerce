"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegistrationSuccess() {
  const [show, setShow] = useState(true);
  const router = useRouter();

  if (!show) return null;

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div
        className="card position-relative text-center p-4 shadow"
        style={{ maxWidth: "420px", borderRadius: "12px" }}
      >
        {/* Close Icon */}
        <button
          className="btn btn-light border-0 position-absolute d-none"
          style={{ top: "10px", right: "10px" }}
          onClick={() => setShow(false)}
        >
          ✖
        </button>

        {/* Icon (Thumb + Circle Check) */}
        <div className="d-flex justify-content-center position-relative">
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 64 64">
  {/* Hand (Thumbs Up) - Height কমানো */}
  <path 
    d="M20 32c-2 0-4 2-4 4v12c0 2 2 4 4 4h6V32h-6z" 
    fill="#f4c2a0" 
    stroke="#c98a60" 
    strokeWidth="1.5"
  />
  <path 
    d="M26 32c0-5 2-9 6-12 2-2 2-4 2-6s2-4 4-4 4 2 4 4-2 7-2 10h10c2 0 4 2 4 4v12c0 2-2 4-4 4H26V32z" 
    fill="#f4c2a0" 
    stroke="#c98a60" 
    strokeWidth="1.5"
  />

  {/* Circle with checkmark */}
  <circle cx="48" cy="14" r="9" fill="#4dabf7" />
  <path 
    d="M44 14l3 3 5-6" 
    stroke="#fff" 
    strokeWidth="2.5" 
    fill="none" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  />

  {/* Glow Rays */}
  <line x1="48" y1="2" x2="48" y2="6" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
  <line x1="48" y1="22" x2="48" y2="26" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
  <line x1="36" y1="14" x2="40" y2="14" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
  <line x1="56" y1="14" x2="60" y2="14" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
  <line x1="39" y1="5" x2="42" y2="8" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
  <line x1="54" y1="20" x2="57" y2="23" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
  <line x1="39" y1="23" x2="42" y2="20" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
  <line x1="54" y1="8" x2="57" y2="5" stroke="#FFD700" strokeWidth="2" strokeLinecap="round"/>
</svg>


        </div>

        {/* Title */}
        <h4 className="mt-3 fw-bold">Congratulations</h4>

        {/* Message */}
        <p className="text-muted fs-6 px-2">
          Your registration is successful.
         
          Please wait for admin approval.
          <br />
          You will get a mail soon.
        </p>

       
      </div>
    </div>
  );
}
