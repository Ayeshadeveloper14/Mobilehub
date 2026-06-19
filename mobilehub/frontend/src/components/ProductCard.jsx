import React from "react";
import { Heart, Scale, ShoppingBag, Star } from "lucide-react";

export const ProductCard = ({
  product,
  isWished = false,
  isCompared = false,
  onToggleWishlist,
  onToggleCompare,
  onAddToCart,
  onClick,
}) => {
  // Determine badge values
  let badgeText = null;
  if (product.discountPrice) {
    badgeText = "Sale";
  } else if (product.newArrival) {
    badgeText = "New";
  } else if (product.topSelling) {
    badgeText = "Best Seller";
  } else if (product.featured) {
    badgeText = "Featured";
  }

  // Get specs formatting
  const mainStorage = product.specs?.storageOptions?.[0] || "128GB";
  const mainColor = product.specs?.colors?.[0] || "Carbon Grey";
  const shortSpecs = `${mainStorage} • ${mainColor}`;

  // Build rating visual
  const roundedRating = Math.round(product.rating || 5);
  const starsArray = Array.from({ length: 5 }, (_, i) => i < roundedRating);

  return (
    <div 
      onClick={onClick}
      className="bg-[#FFFFFF] rounded-[24px] border border-gray-100/80 p-6 flex flex-col justify-between group cursor-pointer transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_24px_48px_-15px_rgba(17,24,39,0.06),0_12px_24px_-8px_rgba(17,24,39,0.03)] relative h-full w-full select-none"
    >
      <div>
        {/* Top Header Row with Badge & Minimal Aux Actions */}
        <div className="flex items-center justify-between mb-4 z-20 relative">
          <div>
            {badgeText ? (
              <span className="text-[9px] tracking-widest font-mono font-extrabold uppercase text-[#2563EB] bg-[#2563EB]/5 px-2.5 py-1 rounded-md border border-[#2563EB]/10">
                {badgeText}
              </span>
            ) : (
              <span className="text-[9px] tracking-widest font-mono font-bold uppercase text-gray-400">
                Flagship
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Save Button */}
            {onToggleWishlist && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWishlist(product, e);
                }}
                className={`p-2 rounded-full transition-all duration-300 ${
                  isWished 
                    ? "bg-rose-50 text-rose-500 border border-rose-100 scale-102" 
                    : "bg-gray-50/50 text-gray-400 hover:text-rose-500 hover:bg-rose-50/30 border border-transparent hover:border-rose-100/30"
                }`}
                title="Save to Wishlist"
              >
                <Heart className={`w-3.5 h-3.5 ${isWished ? "fill-rose-500 text-rose-500" : "text-current"}`} />
              </button>
            )}

            {/* Compare Button */}
            {onToggleCompare && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCompare(product, e);
                }}
                className={`p-2 rounded-full transition-all duration-200 ${
                  isCompared 
                    ? "bg-blue-50 text-[#2563EB] border border-blue-100 scale-102" 
                    : "bg-gray-50/50 text-gray-400 hover:text-[#2563EB] hover:bg-blue-50/20 border border-transparent hover:border-blue-100/20"
                }`}
                title="Compare Specifications"
              >
                <Scale className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Large Centered Premium Product Image (70% of card visual weight) */}
        <div className="h-56 sm:h-64 w-full flex items-center justify-center bg-gray-50/65 rounded-[18px] mb-6 overflow-hidden relative transition-all duration-500 group-hover:bg-gray-50/40 p-4 border border-gray-100/30">
          <img 
            src={product.images[0]} 
            alt={product.name} 
            className="max-h-full max-w-full object-contain filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.04)] transition-transform duration-500 ease-out group-hover:scale-106"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Brand Name */}
        <p className="text-[10px] tracking-[0.25em] font-mono font-extrabold text-gray-400 uppercase text-left">
          {product.brandName}
        </p>

        {/* Product Name */}
        <h3 className="font-extrabold text-[#111827] text-base group-hover:text-[#2563EB] transition-colors duration-300 tracking-tight mt-1 line-clamp-1 text-left font-sans">
          {product.name}
        </h3>

        {/* Short Specification */}
        <p className="text-[11px] text-gray-400 font-semibold mt-1 text-left tracking-wide line-clamp-1">
          {shortSpecs}
        </p>

        {/* Rating Layout matching exact example: ★★★★★ 4.9 */}
        <div className="flex items-center gap-1.5 mt-2.5 justify-start">
          <div className="flex gap-0.5">
            {starsArray.map((filled, i) => (
              <Star 
                key={i} 
                className={`w-3.5 h-3.5 ${filled ? "text-amber-400 fill-amber-400" : "text-gray-200"}`} 
              />
            ))}
          </div>
          <span className="text-[11px] text-gray-900 font-extrabold">{product.rating.toFixed(1)}</span>
        </div>
      </div>

      {/* Footer block: Price & Add to Cart Button */}
      <div className="mt-5">
        {/* Price section */}
        <div className="flex items-center justify-between border-t border-gray-50 pt-4 mb-4">
          <div className="text-left">
            <span className="text-[8px] text-gray-400 uppercase block font-mono font-bold tracking-widest">Base Premium Price</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-black text-[#111827] font-sans tracking-tight">
                ${(product.discountPrice || product.price).toLocaleString()}
              </span>
              {product.discountPrice && (
                <span className="text-[11px] line-through text-gray-400 font-medium font-sans">
                  ${product.price.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Add To Cart Button */}
        {onAddToCart && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product, e);
            }}
            className="w-full bg-[#111827] hover:bg-[#2563EB] text-white py-3.5 px-4 rounded-xl text-[10px] font-extrabold font-sans tracking-widest uppercase transition-all duration-350 shadow-[0_4px_12px_rgba(17,24,39,0.06)] hover:shadow-[0_8px_24px_rgba(37,99,235,0.22)] flex items-center justify-center gap-2 transform active:scale-[0.98] focus:outline-none"
          >
            <ShoppingBag className="w-3.5 h-3.5 stroke-[2]" />
            <span>Add To Cart</span>
          </button>
        )}
      </div>
    </div>
  );
};
