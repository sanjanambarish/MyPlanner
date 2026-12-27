import * as React from 'react';
import { motion } from 'framer-motion';

/**
 * Handcrafted Kawaii Avocado Brand Icon (Matches the exact Pinterest sticker aesthetic:
 * forest-green rind, creamy butter-lime flesh, rosy cheeks, cute smile, glossy chestnut heart-pit, and stem leaf)
 */
export const KawaiiAvocadoLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* White die-cut sticker halo */}
    <path
      d="M 32 5 C 21 5 15 17 12 30 C 9 44 16 58 32 58 C 48 58 55 44 52 30 C 49 17 43 5 32 5 Z"
      fill="#FFFFFF"
      stroke="#FFFFFF"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    {/* Stem & Tiny Sprout Leaf */}
    <path d="M 31 7 Q 32 2 35 2" stroke="#6E472B" strokeWidth="2.8" strokeLinecap="round" fill="none" />
    <path d="M 33 6 Q 42 1 44 7 Q 38 11 33 6 Z" fill="#77B255" stroke="#2B4C24" strokeWidth="1.6" />

    {/* Outer Forest Rind */}
    <path
      d="M 32 7 C 22 7 17 18 14 30 C 11 43 18 56 32 56 C 46 56 53 43 50 30 C 47 18 42 7 32 7 Z"
      fill="#4D803C"
      stroke="#253F1E"
      strokeWidth="2.4"
    />
    {/* Mid Matcha Rim */}
    <path
      d="M 32 10 C 23.5 10 19 20 16.5 30.5 C 14 42 20 53 32 53 C 44 53 50 42 47.5 30.5 C 45 20 40.5 10 32 10 Z"
      fill="#9ED076"
    />
    {/* Inner Creamy Butter-Lime Flesh */}
    <path
      d="M 32 13 C 25 13 21 21.5 19 31 C 17 40.5 22 50 32 50 C 42 50 47 40.5 45 31 C 43 21.5 39 13 32 13 Z"
      fill="#EFF7CF"
    />

    {/* Cute Kawaii Eyes, Smile & Rosy Cheeks */}
    <circle cx="25.5" cy="23.5" r="2.1" fill="#263820" />
    <circle cx="38.5" cy="23.5" r="2.1" fill="#263820" />
    <circle cx="24.9" cy="22.8" r="0.7" fill="#FFFFFF" />
    <circle cx="37.9" cy="22.8" r="0.7" fill="#FFFFFF" />
    <ellipse cx="22" cy="26.2" rx="2.6" ry="1.5" fill="#F2938E" opacity="0.85" />
    <ellipse cx="42" cy="26.2" rx="2.6" ry="1.5" fill="#F2938E" opacity="0.85" />
    <path
      d="M 29.5 25 Q 32 27.6 34.5 25"
      fill="none"
      stroke="#263820"
      strokeWidth="1.9"
      strokeLinecap="round"
    />

    {/* Warm Chestnut Heart-Shaped Pit */}
    <path
      d="M 32 45.5 C 32 45.5 22 39.5 22 33.8 C 22 30.5 24.8 28.8 27.4 29.4 C 29.6 29.9 31.1 31.4 32 32.8 C 32.9 31.4 34.4 29.9 36.6 29.4 C 39.2 28.8 42 30.5 42 33.8 C 42 39.5 32 45.5 32 45.5 Z"
      fill="#9A5B37"
      stroke="#5C331C"
      strokeWidth="1.8"
    />
    {/* Glossy Seed Highlight */}
    <ellipse
      cx="27.2"
      cy="33.5"
      rx="2.3"
      ry="1.2"
      transform="rotate(-28 27.2 33.5)"
      fill="#C98B63"
      opacity="0.85"
    />
  </svg>
);

/**
 * Tiny Avocado Pit Checkbox Fill Icon when a task/habit is completed in Avocado Theme
 */
export const AvocadoPitCheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#CBE69E" />
    <circle cx="12" cy="12" r="6.2" fill="#965734" />
    <ellipse cx="10.2" cy="10.2" rx="1.8" ry="1" transform="rotate(-30 10.2 10.2)" fill="#C98C65" />
  </svg>
);

/**
 * Die-Cut White-Bordered Corner Stationery Stickers (Inspired directly by Images 3, 4 & 6:
 * 5-petal pastel sage flowers, sage butterflies, botanical leaf sprigs, and blushing heart-pit avocado!)
 * Positioned gently in outer viewport margins so they never block text or controls.
 */
export const AvocadoCornerStickers: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] hidden xl:block overflow-hidden select-none"
    >
      {/* Top-Left Die-Cut Botanical Leaf Sprig + Pastel 5-Petal Gingham Flower */}
      <motion.div
        animate={{ y: [0, -5, 0], rotate: [0, 1.5, 0] }}
        transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
        className="absolute -left-3 top-20 opacity-90 drop-shadow-md"
      >
        <svg width="138" height="160" viewBox="0 0 140 160">
          {/* Botanical Sprig with white sticker border */}
          <g stroke="#FFFFFF" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round">
            <path d="M -5 135 Q 35 90 68 45" fill="none" />
            <ellipse cx="32" cy="75" rx="18" ry="9" transform="rotate(-55 32 75)" fill="#FFFFFF" />
            <ellipse cx="56" cy="88" rx="18" ry="9" transform="rotate(-12 56 88)" fill="#FFFFFF" />
            <ellipse cx="54" cy="48" rx="17" ry="8.5" transform="rotate(-48 54 48)" fill="#FFFFFF" />
            <ellipse cx="76" cy="58" rx="16" ry="8" transform="rotate(-8 76 58)" fill="#FFFFFF" />
          </g>
          <path d="M -5 135 Q 35 90 68 45" stroke="#7A6248" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <ellipse cx="32" cy="75" rx="18" ry="9" transform="rotate(-55 32 75)" fill="#88B874" stroke="#3F6634" strokeWidth="1.6" />
          <ellipse cx="56" cy="88" rx="18" ry="9" transform="rotate(-12 56 88)" fill="#9AC784" stroke="#3F6634" strokeWidth="1.6" />
          <ellipse cx="54" cy="48" rx="17" ry="8.5" transform="rotate(-48 54 48)" fill="#88B874" stroke="#3F6634" strokeWidth="1.6" />
          <ellipse cx="76" cy="58" rx="16" ry="8" transform="rotate(-8 76 58)" fill="#A3CE8E" stroke="#3F6634" strokeWidth="1.6" />

          {/* 5-Petal Pastel Green Flower Sticker */}
          <g transform="translate(96, 118)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <circle
                key={`w-${deg}`}
                cx="0"
                cy="-13"
                r="13.5"
                fill="#FFFFFF"
                transform={`rotate(${deg})`}
              />
            ))}
            {[0, 72, 144, 216, 288].map((deg) => (
              <circle
                key={deg}
                cx="0"
                cy="-13"
                r="10"
                fill="#B8DCAC"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="7.5" fill="#FDF09E" />
          </g>
        </svg>
      </motion.div>

      {/* Top-Right Die-Cut Sage Butterfly Sticker (Straight from Image 3 & 6!) */}
      <motion.div
        animate={{ y: [0, -7, 0], rotate: [-6, -2, -6] }}
        transition={{ repeat: Infinity, duration: 6.2, ease: 'easeInOut' }}
        className="absolute right-5 top-24 opacity-90 drop-shadow-md"
      >
        <svg width="88" height="78" viewBox="0 0 90 80">
          {/* White die-cut sticker outline */}
          <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="8" strokeLinejoin="round">
            <ellipse cx="27" cy="30" rx="18" ry="14" transform="rotate(-24 27 30)" />
            <ellipse cx="63" cy="30" rx="18" ry="14" transform="rotate(24 63 30)" />
            <ellipse cx="31" cy="50" rx="13" ry="11" transform="rotate(18 31 50)" />
            <ellipse cx="59" cy="50" rx="13" ry="11" transform="rotate(-18 59 50)" />
          </g>
          {/* Sage Butterfly Wings */}
          <ellipse cx="27" cy="30" rx="18" ry="14" transform="rotate(-24 27 30)" fill="#99BFA4" stroke="#223628" strokeWidth="2" />
          <ellipse cx="63" cy="30" rx="18" ry="14" transform="rotate(24 63 30)" fill="#99BFA4" stroke="#223628" strokeWidth="2" />
          <ellipse cx="31" cy="50" rx="13" ry="11" transform="rotate(18 31 50)" fill="#A9CCB3" stroke="#223628" strokeWidth="2" />
          <ellipse cx="59" cy="50" rx="13" ry="11" transform="rotate(-18 59 50)" fill="#A9CCB3" stroke="#223628" strokeWidth="2" />
          {/* Body & Antennae */}
          <rect x="43" y="24" width="4" height="30" rx="2" fill="#1F2E23" />
          <path d="M 45 25 Q 39 14 34 15" fill="none" stroke="#1F2E23" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M 45 25 Q 51 14 56 15" fill="none" stroke="#1F2E23" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </motion.div>

      {/* Bottom-Left Cute Kawaii Blushing Avocado Sticker + Floating Hearts */}
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
        className="absolute left-5 bottom-6 opacity-95 drop-shadow-md"
      >
        <div className="relative">
          <KawaiiAvocadoLogo className="h-20 w-20 -rotate-6" />
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            className="absolute -right-4 -top-3"
          >
            <path
              d="M 18 30 C 18 30 6 22 6 13.5 C 6 9.5 9.5 7 13 8 C 15.5 8.7 17 10.8 18 12.5 C 19 10.8 20.5 8.7 23 8 C 26.5 7 30 9.5 30 13.5 C 30 22 18 30 18 30 Z"
              fill="#EA8079"
              stroke="#FFFFFF"
              strokeWidth="3"
            />
          </svg>
        </div>
      </motion.div>
    </div>
  );
};
