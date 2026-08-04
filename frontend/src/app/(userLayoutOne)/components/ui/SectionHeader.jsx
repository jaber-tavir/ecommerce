import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function SectionHeader({ title, href = "#", showSeeMore = true, darkMode }) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
      <h2 className={`text-xl md:text-2xl font-extrabold ${
        darkMode ? "text-text-on-primary" : "text-text-primary"
      }`}>
        {title}
      </h2>
      {showSeeMore && (
        <Link
          href={href}
          className={`flex items-center gap-1 text-sm font-semibold hover:underline transition-colors
            ${darkMode ? "text-primary-100" : "text-primary"}`}>
          View All <ChevronRight size={15} />
        </Link>
      )}
    </div>
  );
}