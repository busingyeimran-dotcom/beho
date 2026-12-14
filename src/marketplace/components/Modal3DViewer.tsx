import React, { useState } from 'react';
import {
  X,
  RotateCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Box,
  ShoppingCart,
  Star,
  Check,
  Eye,
  Layers,
} from 'lucide-react';
import { Product } from '../data/mockData';

interface Modal3DViewerProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

export const Modal3DViewer: React.FC<Modal3DViewerProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [selectedColor, setSelectedColor] = useState(0);
  const [showWireframe, setShowWireframe] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);

  if (!product) return null;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const delta = e.clientX - startX;
    setRotation((prev) => prev + delta * 0.5);
    setStartX(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/60 dark:bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#0d101a] border border-amber-500/40 dark:border-white/15 rounded-3xl overflow-hidden shadow-[0_28px_70px_rgba(32,22,8,0.28)] dark:shadow-2xl flex flex-col md:flex-row">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-stone-100 dark:bg-white/10 hover:bg-stone-200 dark:hover:bg-white/20 text-stone-600 dark:text-neutral-300 hover:text-stone-900 dark:hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left: 3D Interactive Viewport */}
        <div
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="relative flex-1 min-h-[380px] bg-gradient-to-b from-[#ebe6dc] via-[#e2dbce] to-[#d7cec0] dark:from-[#161c2c] dark:via-[#101522] dark:to-[#0a0d14] flex items-center justify-center cursor-grab active:cursor-grabbing select-none p-6"
        >
          {/* Subtle Grid floor for 3D depth */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/15 dark:from-amber-500/10 via-transparent to-transparent pointer-events-none" />

          {/* Top Bar Badges */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-bold text-black bg-amber-400 rounded-full flex items-center gap-1 shadow-sm">
              <Box className="w-3.5 h-3.5" />
              <span>3D Interactive</span>
            </span>
            <span className="px-2.5 py-1 text-xs font-medium text-stone-800 dark:text-neutral-300 bg-white/80 dark:bg-white/10 border border-stone-300/80 dark:border-transparent rounded-full backdrop-blur-sm">
              Drag to Rotate 360°
            </span>
          </div>

          {/* 3D Product Image with interactive transforms */}
          <div
            style={{
              transform: `perspective(1000px) rotateY(${rotation}deg) scale(${zoom})`,
              transition: isDragging ? 'none' : 'transform 0.25s ease-out',
            }}
            className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center"
          >
            <img
              src={product.image}
              alt={product.title}
              className={`max-w-full max-h-full object-contain mkt-dark-card-img drop-shadow-[0_22px_28px_rgba(32,22,8,0.28)] dark:drop-shadow-[0_25px_35px_rgba(0,0,0,0.8)] ${
                showWireframe ? 'opacity-70 invert hue-rotate-180' : ''
              }`}
            />
          </div>

          {/* Viewport Control Strip */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 p-1.5 rounded-full bg-white/85 dark:bg-black/60 border border-stone-300/90 dark:border-white/15 backdrop-blur-md shadow-md">
            <button
              onClick={() => setRotation((prev) => prev - 45)}
              title="Rotate Left"
              className="p-1.5 rounded-full text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/80 dark:hover:bg-white/10 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setRotation((prev) => prev + 45)}
              title="Rotate Right"
              className="p-1.5 rounded-full text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/80 dark:hover:bg-white/10 transition-colors"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <div className="w-[1px] h-4 bg-stone-300 dark:bg-white/20" />
            <button
              onClick={() => setZoom((prev) => Math.max(0.7, prev - 0.2))}
              title="Zoom Out"
              className="p-1.5 rounded-full text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/80 dark:hover:bg-white/10 transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoom((prev) => Math.min(1.8, prev + 0.2))}
              title="Zoom In"
              className="p-1.5 rounded-full text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/80 dark:hover:bg-white/10 transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <div className="w-[1px] h-4 bg-stone-300 dark:bg-white/20" />
            <button
              onClick={() => setShowWireframe(!showWireframe)}
              title="Toggle Wireframe mode"
              className={`p-1.5 rounded-full transition-colors ${
                showWireframe ? 'text-amber-700 dark:text-amber-400 bg-amber-500/20' : 'text-stone-700 dark:text-neutral-300 hover:text-stone-950 dark:hover:text-white hover:bg-stone-200/80 dark:hover:bg-white/10'
              }`}
            >
              <Layers className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Specifications & Commerce */}
        <div className="w-full md:w-80 p-6 flex flex-col justify-between bg-[#fcfaf5] dark:bg-[#0b0e17] border-t md:border-t-0 md:border-l border-stone-200/90 dark:border-white/10 text-left">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-amber-700 dark:text-amber-400 uppercase">
              {product.category}
            </span>
            <h2 className="text-xl font-bold text-stone-900 dark:text-white tracking-tight mt-1">
              {product.title}
            </h2>

            {/* Price */}
            <div className="mt-2 text-2xl font-extrabold text-amber-700 dark:text-white tracking-tight">
              {product.price}
            </div>

            {/* Ratings */}
            <div className="flex items-center gap-1.5 mt-2 text-xs text-stone-600 dark:text-neutral-300">
              <div className="flex text-amber-500 dark:text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-500 dark:fill-amber-400" />
                <Star className="w-3.5 h-3.5 fill-amber-500 dark:fill-amber-400" />
                <Star className="w-3.5 h-3.5 fill-amber-500 dark:fill-amber-400" />
                <Star className="w-3.5 h-3.5 fill-amber-500 dark:fill-amber-400" />
                <Star className="w-3.5 h-3.5 fill-amber-500 dark:fill-amber-400" />
              </div>
              <span className="font-semibold text-stone-900 dark:text-white">{product.rating}</span>
              <span className="text-stone-500 dark:text-neutral-400">({product.reviewsCount} verified reviews)</span>
            </div>

            {/* Description */}
            <p className="mt-4 text-xs text-stone-600 dark:text-neutral-300 leading-relaxed">
              {product.description}
            </p>

            {/* Dimensions */}
            {product.dimensions && (
              <div className="mt-4 p-2.5 rounded-xl bg-white dark:bg-white/5 border border-stone-200/90 dark:border-white/10">
                <span className="text-[10px] font-bold text-stone-500 dark:text-neutral-400 uppercase tracking-wider block">
                  3D Spatial Dimensions
                </span>
                <span className="text-xs font-semibold text-stone-800 dark:text-neutral-200 mt-0.5 block">
                  {product.dimensions}
                </span>
              </div>
            )}

            {/* Color Swatches */}
            {product.colors && product.colors.length > 0 && (
              <div className="mt-4">
                <span className="text-[10px] font-bold text-stone-500 dark:text-neutral-400 uppercase tracking-wider block mb-1.5">
                  Finish / Material
                </span>
                <div className="flex items-center gap-2">
                  {product.colors.map((color, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedColor(idx)}
                      style={{ backgroundColor: color }}
                      className={`w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center ${
                        selectedColor === idx
                          ? 'border-amber-500 dark:border-amber-400 scale-110 shadow-[0_0_10px_rgba(234,179,8,0.5)]'
                          : 'border-stone-300 dark:border-white/20 hover:scale-105'
                      }`}
                    >
                      {selectedColor === idx && <Check className="w-3 h-3 text-white mix-blend-difference" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Add to Cart CTA */}
          <div className="mt-6 pt-4 border-t border-stone-200 dark:border-white/10">
            <button
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
              className="w-full py-3 px-4 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-neutral-950 font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(234,179,8,0.35)] hover:shadow-[0_0_25px_rgba(234,179,8,0.5)] transition-all"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart ({product.price})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
