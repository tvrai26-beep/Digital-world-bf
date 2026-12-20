import React from 'react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/senpremium';
import { ProductArtwork } from './BrandArtwork';

interface ProductCardProps {
  product: Product;
  variant?: 'carousel' | 'grid';
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, variant = 'carousel' }) => {
  const { navigate, formatMoney, addToCart } = useStore();

  return (
    <article className="group relative bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(20,32,44,0.05)] hover:shadow-[0_10px_28px_rgba(20,32,44,0.1)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
      {/* Discount Tag */}
      {product.discountPercent && (
        <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full bg-[#F7941D] text-white text-[11px] font-bold tabular-nums shadow-xs">
          −{product.discountPercent} %
        </span>
      )}

      <a
        href={`/subscription/${product.id}`}
        onClick={(e) => {
          e.preventDefault();
          navigate(`/subscription/${product.id}`);
        }}
        className="flex-1 flex flex-col p-3.5 text-center"
      >
        <div className="w-full aspect-[16/10] mb-3.5">
          <ProductArtwork brand={product.brand} title={product.title} imageUrl={product.imageUrl} />
        </div>

        {variant === 'grid' && (
          <p className="text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1 truncate">
            {product.subtitleTag}
          </p>
        )}

        <h3 className="font-display font-bold text-[14px] text-[#14202C] leading-snug line-clamp-2 min-h-[2.4rem] flex items-center justify-center">
          {product.title}
        </h3>

        <div className="mt-2 pt-1 flex flex-col items-center justify-end">
          {product.priceOnRequest ? (
            <span className="font-display font-extrabold text-[13px] text-[#009E49]">
              Prix sur demande
            </span>
          ) : (
            <>
              {product.oldPriceFcfa && (
                <span className="text-xs text-slate-400 line-through tabular-nums">
                  {formatMoney(product.oldPriceFcfa)}
                </span>
              )}
              <span
                className={`font-display font-extrabold text-[15px] tabular-nums ${
                  product.oldPriceFcfa ? 'text-[#F7941D]' : 'text-[#14202C]'
                }`}
              >
                {formatMoney(product.priceFcfa)}
              </span>
            </>
          )}
        </div>
      </a>

      {variant === 'grid' && (
        <div className="px-3.5 pb-3.5">
          {product.priceOnRequest ? (
            <button
              type="button"
              onClick={() => navigate(`/subscription/${product.id}`)}
              className="w-full py-2.5 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Voir les détails
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                addToCart({
                  productId: product.id,
                  title: product.title,
                  brand: product.brand,
                  variantLabel: product.typeLabel,
                  region: product.region,
                  unitPriceFcfa: product.priceFcfa,
                  quantity: 1,
                })
              }
              className="w-full py-2.5 rounded-xl bg-[#F7941D] hover:bg-[#E07B0A] text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Ajouter au panier
            </button>
          )}
        </div>
      )}
    </article>
  );
};
