"use client";

import React from "react";
import { bookstoreConfig } from "@/data/catalog";

interface HeaderProps {
  onOpenEnquiry: () => void;
}

export function Header({ onOpenEnquiry }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#dbe7f5] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10 xl:px-14">
        <a
          href="#top"
          className="group inline-flex shrink-0 items-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9]"
        >
          {bookstoreConfig.logoUrl ? (
            <img
              src={bookstoreConfig.logoUrl}
              alt={`${bookstoreConfig.name} — Learn, Innovate, Automate, Succeed`}
              className="h-10 w-auto object-contain sm:h-12"
            />
          ) : (
            <span className="whitespace-nowrap font-serif text-lg font-extrabold tracking-tight text-[#062863] sm:text-xl">
              {bookstoreConfig.name}
            </span>
          )}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center text-sm font-bold text-[#062863] md:flex"
        >
          <a
            href="#bookshelf"
            className="px-4 py-1.5 transition hover:text-[#12b5b0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9]"
          >
            Books
          </a>
          <span className="h-4 w-px bg-[#cbd8ea]" aria-hidden="true" />
          <a
            href="#explore-shelf"
            className="px-4 py-1.5 transition hover:text-[#12b5b0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9]"
          >
            Explore Shelf
          </a>
          <span className="h-4 w-px bg-[#cbd8ea]" aria-hidden="true" />
          <a
            href="#about-us"
            className="px-4 py-1.5 transition hover:text-[#12b5b0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9]"
          >
            About Us
          </a>
        </nav>

        <button
          type="button"
          onClick={onOpenEnquiry}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#062863] to-[#0057d9] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_-4px_rgba(0,87,217,0.4)] transition hover:from-[#0a3682] hover:to-[#0d6be8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9] sm:px-6 sm:py-2.5 sm:text-sm"
        >
          <span>Enquiry / Bulk Order</span>
        </button>
      </div>

      {/* Compact mobile nav partition */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-center border-t border-[#e7eff9] bg-[#f7faff] px-4 py-1.5 text-xs font-bold text-[#062863] md:hidden"
      >
        <a href="#bookshelf" className="px-3 py-1 hover:text-[#12b5b0]">
          Books
        </a>
        <span className="h-3.5 w-px bg-[#cbd8ea]" aria-hidden="true" />
        <a href="#explore-shelf" className="px-3 py-1 hover:text-[#12b5b0]">
          Explore Shelf
        </a>
        <span className="h-3.5 w-px bg-[#cbd8ea]" aria-hidden="true" />
        <a href="#about-us" className="px-3 py-1 hover:text-[#12b5b0]">
          About Us
        </a>
      </nav>
    </header>
  );
}
