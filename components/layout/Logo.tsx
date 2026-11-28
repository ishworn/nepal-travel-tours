import React from "react";
import Link from "next/link";
import Image from "next/image";

interface LogoProps {
  className?: string;
  isScrolled?: boolean;
  lightOnly?: boolean;
}

export function Logo({ className = "", lightOnly = false }: LogoProps) {
  return (
    <Link
      href="/"
      className={`group flex items-center gap-3 transition-transform duration-200 hover:scale-[1.02] ${className}`}
      aria-label="TrekWithAmrit Homepage"
    >
      {/* Brand Icon Image */}
      <div className="relative flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-900 shadow-md ring-1 ring-white/20 transition-all duration-300 group-hover:shadow-emerald-900/30">
        <Image
          src="/images/destinations/Icon2.jpg"
          alt="TrekWithAmrit Logo"
          width={44}
          height={44}
          priority
          className="h-full w-full object-cover"
        />
      </div>

      {/* Brand Text */}
      <div className="flex flex-col">
        <div className="flex items-center leading-none">
          <span
            className={`text-xl sm:text-2xl font-black tracking-tight ${
              lightOnly ? "text-white" : "text-emerald-950 group-hover:text-emerald-800"
            }`}
          >
            TrekWith<span className="text-orange-600">Amrit</span>
          </span>
        </div>
        <span
          className={`text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase mt-0.5 ${
            lightOnly ? "text-emerald-200" : "text-stone-500"
          }`}
        >
          Nepal Trekking & Tours
        </span>
      </div>
    </Link>
  );
}
