// app/components/FaviconUpdater.jsx
"use client";

import { useEffect } from "react";

export default function FaviconUpdater() {
//   useEffect(() => {
//     // Function to update favicon
//     const updateFavicon = (url) => {
//       // Remove existing favicon links
//       const existingLinks = document.querySelectorAll('link[rel*="icon"]');
//       existingLinks.forEach(link => link.remove());
      
//       // Add new favicon
//       const link = document.createElement('link');
//       link.rel = 'icon';
//       link.href = url;
//       link.type = url.includes('.svg') ? 'image/svg+xml' : 
//                   url.includes('.png') ? 'image/png' : 
//                   url.includes('.ico') ? 'image/x-icon' : 
//                   'image/png';
      
//       document.head.appendChild(link);
      
//       // Also add for apple devices
//       const appleLink = document.createElement('link');
//       appleLink.rel = 'apple-touch-icon';
//       appleLink.href = url;
//       document.head.appendChild(appleLink);
//     };

//     // Fetch and update favicon
//     async function fetchAndUpdateFavicon() {
//       try {
//         const res = await fetch(
//           `${process.env.NEXT_PUBLIC_API_URL}/common/fetch/settings/information`,
//           { cache: 'no-store' }
//         );
        
//         if (res.ok) {
//           const data = await res.json();
//           if (data?.site_icon) {
//             const faviconUrl = `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.site_icon}`;
//             console.log("Setting favicon to:", faviconUrl);
//             updateFavicon(faviconUrl);
//           }
//         }
//       } catch (error) {
//         console.error("Failed to update favicon:", error);
//       }
//     }

//     fetchAndUpdateFavicon();
//   }, []);

  return null;
}