import * as React from 'react';
import { motion } from 'framer-motion';

/**
 * Handcrafted Kawaii Capybara Brand Icon with a Yuzu Tangerine Balanced on Its Head!
 * Matches the cozy caramel-mocha & tangerine aesthetic of the Pinterest images.
 */
export const KawaiiCapybaraLogo: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    {/* White die-cut sticker halo */}
    <g stroke="#FFFFFF" strokeWidth="5" strokeLinejoin="round">
      <circle cx="32" cy="12" r="6" fill="#FFFFFF" />
      <circle cx="17" cy="23" r="5.5" fill="#FFFFFF" />
      <circle cx="47" cy="23" r="5.5" fill="#FFFFFF" />
      <rect x="11" y="20" width="42" height="36" rx="19" fill="#FFFFFF" />
    </g>

    {/* Little Round Capybara Ears */}
    <circle cx="17.5" cy="23" r="5" fill="#8C6243" stroke="#3D2618" strokeWidth="2" />
    <circle cx="46.5" cy="23" r="5" fill="#8C6243" stroke="#3D2618" strokeWidth="2" />

    {/* Chubby Caramel Capybara Head */}
    <rect
      x="11.5"
      y="20.5"
      width="41"
      height="35"
      rx="18"
      fill="#C4936A"
      stroke="#3D2618"
      strokeWidth="2.3"
    />

    {/* Soft Rosy Blush Cheeks */}
    <ellipse cx="18.5" cy="39" rx="3.6" ry="2.2" fill="#DE7E6D" opacity="0.78" />
    <ellipse cx="45.5" cy="39" rx="3.6" ry="2.2" fill="#DE7E6D" opacity="0.78" />

    {/* Chill Unbothered Sleepy/Happy Capybara Eyes */}
    <path d="M 19 33 Q 22 31.5 24.5 33" fill="none" stroke="#2E1C10" strokeWidth="2.3" strokeLinecap="round" />
    <path d="M 39.5 33 Q 42 31.5 45 33" fill="none" stroke="#2E1C10" strokeWidth="2.3" strokeLinecap="round" />

    {/* Signature Rounded Dark Cocoa Snout + 'Y' Nose & Mouth */}
    <rect
      x="24.5"
      y="32"
      width="15"
      height="18"
      rx="7.5"
      fill="#7A553B"
      stroke="#3D2618"
      strokeWidth="1.8"
    />
    <path
      d="M 29.2 37.2 L 32 39.6 L 34.8 37.2 M 32 39.6 L 32 45.2"
      fill="none"
      stroke="#2B190E"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Cute Bright Yuzu Tangerine Balanced on Top of Head! */}
    <ellipse
      cx="32"
      cy="14.5"
      rx="6.8"
      ry="5.4"
      fill="#F28A30"
      stroke="#3D2618"
      strokeWidth="1.9"
    />
    <ellipse cx="29.8" cy="12.8" rx="1.8" ry="1" fill="#FFD199" opacity="0.8" />
    <path
      d="M 32 9 Q 37 5.5 39 9.2 Q 35.5 11.5 32 9 Z"
      fill="#6BA34D"
      stroke="#2D4A22"
      strokeWidth="1.3"
    />
  </svg>
);

/**
 * Cute Yuzu Tangerine Checkbox Fill Icon when a task is completed in Capybara Theme
 */
export const CapybaraYuzuCheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="13" r="9.5" fill="#F28A30" />
    <ellipse cx="9.2" cy="10" rx="2.4" ry="1.3" transform="rotate(-25 9.2 10)" fill="#FFD4A3" />
    <path d="M 12 3.5 Q 17 1 18.5 4.8 Q 14.8 6.8 12 3.5 Z" fill="#68A34B" />
  </svg>
);

/**
 * Die-Cut White-Bordered Capybara Corner Stationery Stickers
 * Positioned delicately in outer viewport margins on large screens.
 */
export const CapybaraCornerStickers: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] hidden xl:block overflow-hidden select-none"
    >
      {/* Top-Left: Chubby Loafing Capybara with Yuzu Tangerine on Head */}
      <motion.div
        animate={{ y: [0, -4, 0], rotate: [-2, 1, -2] }}
        transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
        className="absolute left-3 top-24 opacity-95 drop-shadow-md"
      >
        <svg width="118" height="104" viewBox="0 0 120 105">
          {/* White die-cut sticker border */}
          <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="8" strokeLinejoin="round">
            <ellipse cx="56" cy="66" rx="38" ry="25" />
            <ellipse cx="82" cy="46" rx="23" ry="19" />
            <circle cx="72" cy="22" r="9" />
          </g>
          {/* Loafing Capybara Body */}
          <ellipse cx="56" cy="66" rx="38" ry="25" fill="#C4936A" stroke="#3D2618" strokeWidth="2.4" />
          {/* Little Paws */}
          <ellipse cx="34" cy="88" rx="7" ry="4.5" fill="#6B4830" stroke="#3D2618" strokeWidth="2" />
          <ellipse cx="76" cy="88" rx="7" ry="4.5" fill="#6B4830" stroke="#3D2618" strokeWidth="2" />
          {/* Ear */}
          <circle cx="66" cy="30" r="5.5" fill="#855B3D" stroke="#3D2618" strokeWidth="2.2" />
          {/* Head */}
          <ellipse cx="82" cy="46" rx="23" ry="19" fill="#C99970" stroke="#3D2618" strokeWidth="2.4" />
          {/* Snout Patch */}
          <ellipse cx="97" cy="48" rx="9" ry="11" fill="#7D563B" />
          {/* Sleepy Eye & Blush */}
          <path d="M 80 43 L 86 43" stroke="#2B190E" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="82" cy="49" rx="4" ry="2.2" fill="#E07E6E" opacity="0.75" />
          <path d="M 98 44 L 100 46.5 L 102 44 M 100 46.5 L 100 52" stroke="#2B190E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          {/* Yuzu Orange on Head */}
          <ellipse cx="75" cy="23" rx="8" ry="6.4" fill="#F28A30" stroke="#3D2618" strokeWidth="2" />
          <path d="M 75 16.5 Q 81 12 83 16.8 Q 79 19 75 16.5 Z" fill="#6BA34D" stroke="#2D4A22" strokeWidth="1.4" />
        </svg>
      </motion.div>

      {/* Top-Right: Hollow Cocoa Stars & Mocha Heart Sticker (From Images 1 & 3!) */}
      <motion.div
        animate={{ y: [0, -6, 0], rotate: [3, -2, 3] }}
        transition={{ repeat: Infinity, duration: 6.4, ease: 'easeInOut' }}
        className="absolute right-6 top-24 opacity-90 drop-shadow-sm"
      >
        <svg width="86" height="86" viewBox="0 0 90 90">
          {/* Hollow Cocoa Star */}
          <path
            d="M 45 12 L 52 28 L 69 30 L 56 42 L 60 59 L 45 50 L 30 59 L 34 42 L 21 30 L 38 28 Z"
            fill="#FFFDF9"
            stroke="#6E4E37"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {/* Floating Chocolate Heart */}
          <path
            d="M 72 78 C 72 78 60 70 60 63 C 60 59.5 63 57.5 66 58.4 C 68.4 59 70.5 60.8 72 62.5 C 73.5 60.8 75.6 59 78 58.4 C 81 57.5 84 59.5 84 63 C 84 70 72 78 72 78 Z"
            fill="#6E4730"
            stroke="#FFFFFF"
            strokeWidth="3.5"
          />
        </svg>
      </motion.div>

      {/* Bottom-Left: Waving "Hi~" Capybara Sticker */}
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 5.8, ease: 'easeInOut' }}
        className="absolute left-5 bottom-6 opacity-95 drop-shadow-md"
      >
        <div className="relative">
          <KawaiiCapybaraLogo className="h-20 w-20 -rotate-3" />
          <span className="absolute -right-5 -top-1 rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#5C3D28] shadow-sm border border-[#DFCBB6]">
            Hi~
          </span>
        </div>
      </motion.div>
    </div>
  );
};
