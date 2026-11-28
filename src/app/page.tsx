"use client";

import React, { useRef, useState } from "react";
import { Award, BookOpen, Cpu, Mail, MapPin, Phone } from "lucide-react";
import { BOOKS_CATALOG, BookItem, bookstoreConfig } from "@/data/catalog";
import { Header } from "@/components/Header";
import { BookshelfCarousel } from "@/components/BookshelfCarousel";
import { SampleReaderModal } from "@/components/SampleReaderModal";
import { EnquiryModal } from "@/components/EnquiryModal";

export default function HomePage() {
  const [readerBook, setReaderBook] = useState<BookItem | null>(null);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryBook, setEnquiryBook] = useState<BookItem | null>(null);

  const bookshelfRef = useRef<HTMLElement>(null);

  const handleOpenHeaderEnquiry = () => {
    setEnquiryBook(null);
    setIsEnquiryOpen(true);
  };

  const handleEnquireFromBook = (book: BookItem) => {
    setReaderBook(null);
    setEnquiryBook(book);
    setIsEnquiryOpen(true);
  };

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#f7faff]">
      <Header onOpenEnquiry={handleOpenHeaderEnquiry} />

      <main className="flex flex-1 flex-col">
        <BookshelfCarousel
          books={BOOKS_CATALOG}
          onSelectBook={(book) => setReaderBook(book)}
          onEnquireBook={handleEnquireFromBook}
          isModalOpen={Boolean(readerBook) || isEnquiryOpen}
          revealImmediatelySignal={0}
          carouselRef={bookshelfRef}
        />

        {/* About Us Section */}
        <section
          id="about-us"
          className="scroll-mt-20 border-t border-[#dbe7f5] bg-white px-4 py-12 sm:px-6 lg:px-10 lg:py-16 xl:px-14"
        >
          <div className="mx-auto w-full max-w-[1440px]">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="inline-block">
                  <h2 className="font-serif text-2xl font-extrabold tracking-tight text-[#062863] sm:text-3xl">
                    About Us
                  </h2>
                  <svg
                    viewBox="0 0 140 12"
                    className="-mt-0.5 h-3 w-28"
                    fill="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="aboutUnderline" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#0057d9" />
                        <stop offset="100%" stopColor="#12b5b0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M3 8C38 2 92 2 136 7"
                      stroke="url(#aboutUnderline)"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <p className="mt-4 text-base font-medium leading-relaxed text-[#334155] sm:text-lg">
                  <strong className="font-bold text-[#062863]">NextGen Minds</strong>{" "}
                  by{" "}
                  <strong className="font-bold text-[#0057d9]">AiRobo</strong>
                  <strong className="font-bold text-[#12b5b0]">skills</strong> makes
                  learning computers, coding, AI, robotics, and electronics simple
                  and exciting. Through hands-on activities, practical projects,
                  and real-life examples, students build creativity, logical
                  thinking, and problem-solving skills for a smarter tomorrow.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#dbe7f5] bg-[#eef5ff] p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#0057d9] shadow-sm">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-[#062863]">
                      NEP 2020 Aligned
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      Mapped for CBSE, ICSE, International Board, and State Board
                      classrooms.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#cdeee9] bg-[#e8faf9] p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#12b5b0] shadow-sm">
                      <Award className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-[#062863]">
                      Authored by IIT Alumni
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      Structured by educators and engineers to bridge theory and
                      real-world tech.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#dbe7f5] bg-[#f0f4ff] p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#062863] shadow-sm">
                      <Cpu className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-sm font-extrabold text-[#062863]">
                      Coding, AI &amp; Robotics
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      Includes Spark Lab exercises, Python, Scratch, Kodu, MS
                      Access, and ESP32 builds.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-[#dbe7f5] bg-gradient-to-br from-[#062863] to-[#0a3d8f] p-6 text-white shadow-[0_20px_40px_-14px_rgba(6,40,99,0.35)] sm:p-8">
                  <p className="text-xs font-extrabold uppercase tracking-widest text-[#5eead4]">
                    Publisher &amp; School Partnerships
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-extrabold text-white sm:text-2xl">
                    AIROBOSKILLS LLP
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-blue-100/85">
                    Mumbai &bull; Delhi &bull; Bangalore &bull; Hyderabad
                  </p>

                  <div className="mt-5 space-y-3 text-sm text-blue-50">
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#2dd4bf]"
                        aria-hidden="true"
                      />
                      <span>62 A, Cuffe Parade, Mumbai - 400 005, Maharashtra</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone
                        className="h-4 w-4 shrink-0 text-[#2dd4bf]"
                        aria-hidden="true"
                      />
                      <span>+91 81693 96564</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Mail
                        className="h-4 w-4 shrink-0 text-[#2dd4bf]"
                        aria-hidden="true"
                      />
                      <span>airoboskills@gmail.com</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={handleOpenHeaderEnquiry}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#12b5b0] px-6 py-3 text-sm font-bold text-[#041d47] shadow-md transition hover:bg-[#2dd4bf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Send School / Bulk Enquiry</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dbe7f5] bg-[#f7faff] px-4 py-4 text-center text-xs text-[#56657a] sm:px-6 lg:px-10 xl:px-14">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-3 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {bookstoreConfig.copyright}. Learn &bull; Innovate &bull; Automate &bull; Succeed.
          </p>
          <button
            type="button"
            onClick={handleOpenHeaderEnquiry}
            className="font-semibold text-[#062863] transition hover:text-[#0057d9]"
          >
            Contact / Bulk Orders
          </button>
        </div>
      </footer>

      <SampleReaderModal
        book={readerBook}
        onClose={() => setReaderBook(null)}
        onEnquire={handleEnquireFromBook}
      />

      <EnquiryModal
        isOpen={isEnquiryOpen}
        books={BOOKS_CATALOG}
        preselectedBook={enquiryBook}
        onClose={() => setIsEnquiryOpen(false)}
      />
    </div>
  );
}
