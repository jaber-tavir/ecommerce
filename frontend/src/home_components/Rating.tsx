"use client";
import { Star } from "lucide-react";
import { siteData } from "../data/siteData";
const RatingRow = ({ stars, count, total }) => {
  const percent = total ? (count / total) * 100 : 0;

  return (
    <div className="flex items-center gap-3">
      {/* Stars */}
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${
              i < stars ? "text-yellow-500 fill-yellow-500" : "text-gray-300"
            }`}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-yellow-500 rounded-full transition-all duration-700"
          style={{ width: `${percent}%` }}
        ></div>
      </div>

      {/* Count */}
      <span className="text-gray-600 text-sm w-6 text-right">{count}</span>
    </div>
  );
};

export default function Rating({product}) {

  const ratingsSummary = [5,4,3,2,1].map(star => ({
  stars: star,
  count: product.reviews?.filter(r => r.rating === star).length
}));

  const ratings = ratingsSummary;

  const total = ratings.reduce((sum, r) => sum + r.count, 0);

  return (
    <div className="space-y-2 bg-white p-4 rounded-lg border border-gray-200 max-w-sm">
      {ratings.map((r) => (
        <RatingRow
          key={r.stars}
          stars={r.stars}
          count={r.count}
          total={total}
        />
      ))}
    </div>
  );
}
