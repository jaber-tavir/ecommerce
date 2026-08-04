// app/layout.js
import "./globals.css";
import ClientLayout from "./ClientLayout";
import Providers from "./providers";
export const dynamic = "force-dynamic";
export const revalidate = 0; // Add this to prevent caching
// export const revalidate = 3600;
export async function generateMetadata() {
  let favicon = "/globe.svg";
  let title = "Loading..";
  let description = "Loading..";

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/common/fetch/settings/information`,
      { 
        cache: "no-store",
        // next: { revalidate: 3600 }, // cache for 1 hour
        next: { revalidate: 0 } // Explicit no cache
      }
    );

    if (res.ok) {
      const data = await res.json();
      // console.log("Fetched favicon data:", data?.site_icon);

      if (data?.site_icon) {
        favicon = `${process.env.NEXT_PUBLIC_ASSET_URL}/uploads/${data.site_icon}`;
        // console.log("Favicon URL set to:", favicon);
      }

      title = data?.site_name || title;
      description = data?.site_motto || description;
    }
  } catch (err) {
    console.error("Failed to fetch settings for metadata:", err);
  }

  return {
    title,
    description,
    metadataBase: new URL(process.env.NEXT_PUBLIC_API_URL),
    icons: {
      // Use array format instead of object
      icon: [
        { url: favicon, type: 'image/png' },
        { url: favicon, sizes: '32x32', type: 'image/png' },
        { url: favicon, sizes: '16x16', type: 'image/png' },
      ],
      shortcut: favicon,
      apple: favicon,
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Add a preconnect for your asset URL to help loading */}
        <link rel="preconnect" href={process.env.NEXT_PUBLIC_ASSET_URL} />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  if(!theme) theme = 'dark';  // fallback to dark
                  document.documentElement.classList.add(theme);
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <Providers><ClientLayout>{children}</ClientLayout></Providers>
      </body>
    </html>
  );
}