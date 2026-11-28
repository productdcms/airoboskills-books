"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Mail,
  ShoppingBag,
  X,
} from "lucide-react";
import { BookItem } from "@/data/catalog";

interface SampleReaderModalProps {
  book: BookItem | null;
  onClose: () => void;
  onEnquire: (book: BookItem) => void;
}

export function SampleReaderModal({
  book,
  onClose,
  onEnquire,
}: SampleReaderModalProps) {
  const [page, setPage] = useState<number>(1);
  const [view, setView] = useState<"sample" | "full-book">("sample");

  useEffect(() => {
    if (book) {
      setPage(1);
      setView("sample");
    }
  }, [book]);

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (view === "sample" && e.key === "ArrowRight") {
        setPage((p) => Math.min(book.samplePages.length, p + 1));
      } else if (view === "sample" && e.key === "ArrowLeft") {
        setPage((p) => Math.max(1, p - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [book, view, onClose]);

  if (!book) return null;

  const totalPages = Math.max(1, book.samplePages.length);
  const safePage = Math.min(Math.max(1, page), totalPages);
  const currentSampleUrl = book.samplePages[safePage - 1] ?? book.samplePages[0];
  const isPdfSample = currentSampleUrl.toLowerCase().includes(".pdf");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#13223b]/65 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-book-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#13223b] shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3.5 sm:px-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="reader-book-title"
                className="truncate font-serif text-lg font-bold text-[#13223b] sm:text-xl"
              >
                {book.title}
              </h2>
              {book.isDemo ? (
                <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-700">
                  Demo Sample
                </span>
              ) : null}
            </div>
            <p className="text-xs text-slate-600 sm:text-sm">by {book.author}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEnquire(book)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#12b5b0]/40 bg-[#e6faf9] px-3 py-1.5 text-xs font-semibold text-[#097b78] transition hover:bg-[#ccf5f3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#12b5b0] sm:text-sm"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enquire</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close reader"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-[#13223b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f45b5b]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body: either Sample Page (1..N) OR Full Book / Purchase Panel */}
        {view === "sample" ? (
          <>
            <div className="flex-1 overflow-y-auto bg-slate-100 p-3 sm:p-6">
              <div className="mx-auto max-w-[560px] overflow-hidden rounded-lg bg-white shadow-lg ring-1 ring-slate-200">
                {isPdfSample ? (
                  <iframe
                    src={`${currentSampleUrl}#page=${safePage}&view=FitH`}
                    title={`${book.title} — Sample Page ${safePage} of ${totalPages}`}
                    className="h-[62vh] w-full border-0"
                  />
                ) : (
                  <img
                    src={currentSampleUrl}
                    alt={`${book.title} — Sample Page ${safePage} of ${totalPages}`}
                    className="block h-auto w-full select-none"
                  />
                )}
              </div>
            </div>

            {/* Sample Footer Controls */}
            <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#13223b] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f45b5b] sm:px-4 sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <span
                className="text-xs font-semibold tracking-wide text-slate-600 sm:text-sm"
                aria-live="polite"
              >
                Page {safePage} of {totalPages}
              </span>

              {safePage < totalPages ? (
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0057d9] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0044b3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9] sm:px-5 sm:text-sm"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setView("full-book")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#062863] px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-[#0b3b8c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9] sm:px-5 sm:text-sm"
                >
                  <BookOpen className="h-4 w-4 text-[#2dd4bf]" aria-hidden="true" />
                  <span>Read the Full Book</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 sm:p-8">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
              <div
                style={{
                  aspectRatio: `${book.coverWidth} / ${book.coverHeight}`,
                }}
                className="w-44 shrink-0 overflow-hidden rounded-lg shadow-book-featured ring-1 ring-slate-200 sm:w-52"
              >
                <img
                  src={book.cover}
                  alt={book.title}
                  width={book.coverWidth}
                  height={book.coverHeight}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="flex-1 text-center sm:text-left">
                {book.genre ? (
                  <p className="text-xs font-bold uppercase tracking-widest text-[#0d9488]">
                    {book.genre}
                  </p>
                ) : null}
                <h3 className="mt-1 font-serif text-2xl font-bold text-[#13223b] sm:text-3xl">
                  {book.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">by {book.author}</p>

                {book.price ? (
                  <p className="mt-4 inline-flex items-baseline gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-lg font-bold text-[#13223b]">
                    <span>{book.price}</span>
                  </p>
                ) : (
                  <p className="mt-4 text-sm font-medium text-slate-600">
                    Pricing available on enquiry
                  </p>
                )}

                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {book.description}
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {book.purchaseUrl ? (
                    <a
                      href={book.purchaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0044e8] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#0036b8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0044e8]"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>Purchase Book</span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onEnquire(book)}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0044e8] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#0036b8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0044e8]"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Enquire to Purchase</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onEnquire(book)}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#13223b] transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f45b5b]"
                  >
                    <Mail className="h-4 w-4 text-[#0d9488]" aria-hidden="true" />
                    <span>Send an Enquiry</span>
                  </button>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setPage(totalPages);
                      setView("sample");
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition hover:text-[#13223b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f45b5b]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Back to Sample Page {totalPages} of {totalPages}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
