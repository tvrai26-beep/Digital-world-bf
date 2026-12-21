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
  const isOutOfStock = product.inStock === false;
  const variantPrices = (product.variants ?? [])
    .map((v) => v.priceFcfa)
    .filter((p) => p > 0);
  const minVariantPrice = variantPrices.length > 0 ? Math.min(...variantPrices) : null;
  const hasMultipleVariants = (product.variants?.length ?? 0) > 1;
  const isPriceOnRequest =
    minVariantPrice === null && (Boolean(product.priceOnRequest) || product.priceFcfa <= 0);
  const displayPriceFcfa = minVariantPrice !== null ? minVariantPrice : product.priceFcfa;

  return (
    <article className="group relative bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(20,32,44,0.05)] hover:shadow-[0_10px_28px_rgba(20,32,44,0.1)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col overflow-hidden">
      {/* Out of stock or Discount Tag */}
      {isOutOfStock ? (
        <span className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 px-2 sm:px-2.5 py-0.5 rounded-full bg-[#E31B23] text-white text-[10px] sm:text-[11px] font-bold shadow-xs">
          Rupture de stock
        </span>
      ) : (
        product.discountPercent && (
          <span className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 px-2 sm:px-2.5 py-0.5 rounded-full bg-[#F7941D] text-white text-[10px] sm:text-[11px] font-bold tabular-nums shadow-xs">
            −{product.discountPercent} %
          </span>
        )
      )}

      <a
        href={`/subscription/${product.id}`}
        onClick={(e) => {
          e.preventDefault();
          navigate(`/subscription/${product.id}`);
        }}
        className="flex-1 flex flex-col p-2.5 sm:p-3.5 text-center"
      >
        <div className={`w-full aspect-[16/10] mb-2.5 sm:mb-3.5 ${isOutOfStock ? 'opacity-60 grayscale-[35%]' : ''}`}>
          <ProductArtwork brand={product.brand} title={product.title} imageUrl={product.imageUrl} />
        </div>

        {variant === 'grid' && (
          <p className="text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-1 truncate">
            {product.subtitleTag}
          </p>
        )}

        <h3 className="font-display font-bold text-[12.5px] sm:text-[14px] text-[#14202C] leading-snug line-clamp-2 min-h-[2.2rem] sm:min-h-[2.4rem] flex items-center justify-center">
          {product.title}
        </h3>

        <div className="mt-1.5 sm:mt-2 pt-1 flex flex-col items-center justify-end">
          {isPriceOnRequest ? (
            <span className="font-display font-extrabold text-[12px] sm:text-[13px] text-[#009E49]">
              Prix sur demande
            </span>
          ) : (
            <>
              {product.oldPriceFcfa && (
                <span className="text-[11px] sm:text-xs text-slate-400 line-through tabular-nums">
                  {formatMoney(product.oldPriceFcfa)}
                </span>
              )}
              <span
                className={`font-display font-extrabold text-[14px] sm:text-[15px] tabular-nums ${
                  product.oldPriceFcfa ? 'text-[#F7941D]' : 'text-[#14202C]'
                }`}
              >
                {hasMultipleVariants && minVariantPrice !== null ? 'Dès ' : ''}
                {formatMoney(displayPriceFcfa)}
              </span>
            </>
          )}
        </div>
      </a>

      {variant === 'grid' && (
        <div className="px-2.5 pb-2.5 sm:px-3.5 sm:pb-3.5">
          {isOutOfStock ? (
            <button
              type="button"
              disabled
              className="w-full py-2 sm:py-2.5 rounded-xl bg-slate-200 text-slate-500 font-bold text-[11px] sm:text-xs cursor-not-allowed"
            >
              Rupture de stock
            </button>
          ) : isPriceOnRequest ? (
            <button
              type="button"
              onClick={() => navigate(`/subscription/${product.id}`)}
              className="w-full py-2 sm:py-2.5 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-bold text-[11px] sm:text-xs transition-colors cursor-pointer"
            >
              Voir les détails
            </button>
          ) : hasMultipleVariants && product.priceFcfa <= 0 ? (
            <button
              type="button"
              onClick={() => navigate(`/subscription/${product.id}`)}
              className="w-full py-2 sm:py-2.5 rounded-xl bg-[#F7941D] hover:bg-[#E07B0A] text-white font-bold text-[11px] sm:text-xs transition-colors cursor-pointer"
            >
              Choisir une option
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
                  unitPriceFcfa: displayPriceFcfa,
                  quantity: 1,
                })
              }
              className="w-full py-2 sm:py-2.5 rounded-xl bg-[#F7941D] hover:bg-[#E07B0A] text-white font-bold text-[11px] sm:text-xs transition-colors cursor-pointer"
            >
              Ajouter au panier
            </button>
          )}
        </div>
      )}
    </article>
  );
};
