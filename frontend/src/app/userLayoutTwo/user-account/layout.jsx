"use client";
import Sidebar from "../user_account_component/Sidebar";
import ClientLayout from "../../ClientLayout";
import Header from "../../../home_components/Header";
import Footer from "../../../home_components/Footer";

export default function RootLayout({ children }) {
  return (
    
     <>
    <Header />
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    <Footer />
    </>
  );
}
