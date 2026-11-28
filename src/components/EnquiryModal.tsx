"use client";

import React, { useEffect, useState } from "react";
import emailjs from "@emailjs/browser";
import { AlertCircle, CheckCircle2, Loader2, Mail, X } from "lucide-react";
import { BookItem } from "@/data/catalog";
import { EnquiryType } from "@/lib/email";
import {
  buildEmailJsTemplateParams,
  getClientEmailJsConfig,
} from "@/lib/emailjs";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface EnquiryModalProps {
  isOpen: boolean;
  books: BookItem[];
  preselectedBook: BookItem | null;
  onClose: () => void;
}

const ENQUIRY_OPTIONS: { value: EnquiryType; label: string; hint: string }[] = [
  {
    value: "general",
    label: "General Enquiry",
    hint: "Questions about our bookstore, syllabus alignment, or editions",
  },
  {
    value: "book",
    label: "Book Enquiry",
    hint: "Ask about or order a specific title",
  },
  {
    value: "bulk",
    label: "Bulk Order",
    hint: "Schools, libraries, book clubs, or wholesale quantities",
  },
];

export function EnquiryModal({
  isOpen,
  books,
  preselectedBook,
  onClose,
}: EnquiryModalProps) {
  const [enquiryType, setEnquiryType] = useState<EnquiryType>("general");
  const [selectedBookId, setSelectedBookId] = useState<string>(
    books[0]?.id ?? ""
  );
  const [bulkQuantities, setBulkQuantities] = useState<Record<string, number>>(
    {}
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [websiteHoneypot, setWebsiteHoneypot] = useState("");

  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    if (preselectedBook) {
      setEnquiryType("book");
      setSelectedBookId(preselectedBook.id);
      setBulkQuantities((prev) =>
        Object.keys(prev).length === 0 ? { [preselectedBook.id]: 10 } : prev
      );
    } else {
      setEnquiryType("general");
      if (!selectedBookId && books[0]) {
        setSelectedBookId(books[0].id);
      }
    }
    setStatus("idle");
    setFeedbackMessage("");
  }, [isOpen, preselectedBook, books]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && status !== "submitting") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, status, onClose]);

  if (!isOpen) return null;

  const toggleBulkBook = (bookId: string) => {
    setBulkQuantities((prev) => {
      const next = { ...prev };
      if (bookId in next) {
        delete next[bookId];
      } else {
        next[bookId] = 10;
      }
      return next;
    });
  };

  const updateBulkQty = (bookId: string, rawValue: string) => {
    const parsed = parseInt(rawValue, 10);
    setBulkQuantities((prev) => ({
      ...prev,
      [bookId]: Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;

    if (websiteHoneypot.trim().length > 0) {
      setStatus("error");
      setFeedbackMessage("Submission rejected by spam protection.");
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedOrg = organization.trim();
    const trimmedAddress = address.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setStatus("error");
      setFeedbackMessage("Please enter your full name.");
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setStatus("error");
      setFeedbackMessage("Please enter a valid email address.");
      return;
    }

    if (trimmedMessage.length < 5) {
      setStatus("error");
      setFeedbackMessage(
        "Please include a short message (at least 5 characters)."
      );
      return;
    }

    let payloadBooks: { id: string; title: string; quantity?: number }[] = [];

    if (enquiryType === "book") {
      const chosen = books.find((b) => b.id === selectedBookId);
      if (!chosen) {
        setStatus("error");
        setFeedbackMessage("Please select a book title.");
        return;
      }
      payloadBooks = [{ id: chosen.id, title: chosen.title }];
    } else if (enquiryType === "bulk") {
      const entries = Object.entries(bulkQuantities);
      if (entries.length === 0) {
        setStatus("error");
        setFeedbackMessage(
          "Please select at least one book title for your bulk order."
        );
        return;
      }
      for (const [id, qty] of entries) {
        if (!Number.isInteger(qty) || qty < 1) {
          const title = books.find((b) => b.id === id)?.title ?? "selected book";
          setStatus("error");
          setFeedbackMessage(
            `Please enter a positive quantity (1 or more) for "${title}".`
          );
          return;
        }
      }
      payloadBooks = entries.map(([id, quantity]) => ({
        id,
        title: books.find((b) => b.id === id)?.title ?? id,
        quantity,
      }));
    }

    setStatus("submitting");
    setFeedbackMessage("");

    const emailJsConfig = getClientEmailJsConfig();
    if (emailJsConfig) {
      try {
        const templateParams = buildEmailJsTemplateParams({
          enquiryType,
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone || undefined,
          organization: trimmedOrg || undefined,
          address: trimmedAddress || undefined,
          message: trimmedMessage,
          books: payloadBooks,
          toEmail: emailJsConfig.toEmail,
        });

        await emailjs.send(
          emailJsConfig.serviceId,
          emailJsConfig.templateId,
          templateParams,
          { publicKey: emailJsConfig.publicKey }
        );

        setStatus("success");
        setFeedbackMessage(
          "Thank you! Your enquiry has been sent via EmailJS."
        );
        return;
      } catch (err) {
        const detail =
          err && typeof err === "object" && "text" in err
            ? String((err as { text: unknown }).text)
            : "";
        setStatus("error");
        setFeedbackMessage(
          detail
            ? `EmailJS delivery failed (${detail}). Your details are preserved—please try again.`
            : "Unable to send via EmailJS right now. Your details are preserved—please retry."
        );
        return;
      }
    }

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryType,
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone || undefined,
          organization: trimmedOrg || undefined,
          address: trimmedAddress || undefined,
          message: trimmedMessage,
          books: payloadBooks.map(({ id, quantity }) => ({ id, quantity })),
          website: websiteHoneypot,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: string;
        code?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus("error");
        setFeedbackMessage(
          data.code === "EMAIL_NOT_CONFIGURED"
            ? "EmailJS is not configured yet. Add NEXT_PUBLIC_EMAILJS_SERVICE_ID, NEXT_PUBLIC_EMAILJS_TEMPLATE_ID, and NEXT_PUBLIC_EMAILJS_PUBLIC_KEY to .env.local and restart the server."
            : data.error ||
                "Unable to send your enquiry right now. Your details are preserved—please try again."
        );
        return;
      }

      setStatus("success");
      setFeedbackMessage(
        data.message || "Thank you! Your enquiry has been delivered to our team."
      );
    } catch {
      setStatus("error");
      setFeedbackMessage(
        "Network error while sending your enquiry. Your details are preserved—please retry."
      );
    }
  };

  const resetForAnother = () => {
    setMessage("");
    setStatus("idle");
    setFeedbackMessage("");
  };

  const totalBulkCopies = Object.values(bulkQuantities).reduce(
    (sum, qty) => sum + (qty > 0 ? qty : 0),
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#13223b]/65 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && status !== "submitting") {
          onClose();
        }
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-[#13223b] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef3ff] text-[#0044e8]">
              <Mail className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="enquiry-modal-title"
                className="font-serif text-lg font-bold text-[#13223b] sm:text-xl"
              >
                Enquiry &amp; Bulk Orders
              </h2>
              <p className="text-xs text-slate-600">
                Direct message to our bookstore inbox
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={status === "submitting"}
            aria-label="Close enquiry form"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-[#13223b] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f45b5b]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {status === "success" ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-2xl font-bold text-[#13223b]">
                Enquiry Sent
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                {feedbackMessage} We will reply directly to{" "}
                <span className="font-semibold text-[#13223b]">{email}</span>.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-[#f45b5b] px-6 py-2.5 text-sm font-semibold text-white shadow-pink-glow transition hover:bg-[#e14949]"
                >
                  Return to Bookshelf
                </button>
                <button
                  type="button"
                  onClick={resetForAnother}
                  className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#13223b] transition hover:bg-slate-50"
                >
                  Send Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Enquiry Type Selector */}
              <fieldset>
                <legend className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Enquiry Type
                </legend>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {ENQUIRY_OPTIONS.map((opt) => {
                    const active = enquiryType === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setEnquiryType(opt.value);
                          setStatus("idle");
                          setFeedbackMessage("");
                        }}
                        aria-pressed={active}
                        className={`rounded-xl border px-3.5 py-2.5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9] ${
                          active
                            ? "border-[#0057d9] bg-[#eef5ff] text-[#062863] ring-1 ring-[#0057d9]/25"
                            : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#12b5b0]/50 hover:bg-slate-100"
                        }`}
                      >
                        <div className="text-sm font-bold">{opt.label}</div>
                        <div className="mt-0.5 text-[11px] leading-snug text-slate-500">
                          {opt.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Single Book Selector (Book Enquiry only) */}
              {enquiryType === "book" ? (
                <div>
                  <label
                    htmlFor="enquiry-book-select"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Select Book Title
                  </label>
                  <select
                    id="enquiry-book-select"
                    value={selectedBookId}
                    onChange={(e) => setSelectedBookId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#13223b] focus:border-[#f45b5b] focus:outline-none"
                  >
                    {books.map((book) => (
                      <option key={book.id} value={book.id}>
                        {book.title} — {book.author}
                        {book.price ? ` (${book.price})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              {/* Multi-Title + Quantity Selector (Bulk Order only) */}
              {enquiryType === "bulk" ? (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Select Titles &amp; Quantities
                    </span>
                    <span className="text-xs font-semibold text-[#0d9488]">
                      {Object.keys(bulkQuantities).length} title(s) •{" "}
                      {totalBulkCopies} total copies
                    </span>
                  </div>
                  <div className="mt-2 max-h-52 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    {books.map((book) => {
                      const isChecked = book.id in bulkQuantities;
                      const qty = bulkQuantities[book.id] ?? 10;
                      return (
                        <div
                          key={book.id}
                          className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 transition ${
                            isChecked
                              ? "border-[#f45b5b]/50 bg-[#fff5f5]"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleBulkBook(book.id)}
                              className="h-4 w-4 rounded border-slate-300 text-[#f45b5b] focus:ring-[#f45b5b]"
                            />
                            <span className="truncate text-sm font-medium text-[#13223b]">
                              {book.title}
                            </span>
                          </label>

                          {isChecked ? (
                            <div className="flex shrink-0 items-center gap-1.5">
                              <label
                                htmlFor={`qty-${book.id}`}
                                className="text-xs font-medium text-slate-600"
                              >
                                Qty
                              </label>
                              <input
                                id={`qty-${book.id}`}
                                type="number"
                                min={1}
                                max={100000}
                                step={1}
                                value={qty === 0 ? "" : qty}
                                onChange={(e) =>
                                  updateBulkQty(book.id, e.target.value)
                                }
                                className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-right text-sm font-semibold text-[#13223b] focus:border-[#f45b5b] focus:outline-none"
                              />
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Contact Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Your Name <span className="text-[#f45b5b]">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#13223b] placeholder:text-slate-400 focus:border-[#f45b5b] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-email"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Email Address <span className="text-[#f45b5b]">*</span>
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#13223b] placeholder:text-slate-400 focus:border-[#f45b5b] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-phone"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Phone Number{" "}
                    <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <input
                    id="enquiry-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#13223b] placeholder:text-slate-400 focus:border-[#f45b5b] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-org"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    School or Organization{" "}
                    <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <input
                    id="enquiry-org"
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="Oakridge Academy"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#13223b] placeholder:text-slate-400 focus:border-[#0057d9] focus:outline-none"
                  />
                </div>
              </div>

              {/* Delivery / Business Address */}
              <div>
                <label
                  htmlFor="enquiry-address"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Delivery / School Address{" "}
                  <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="enquiry-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, city, state, PIN / postal code"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#13223b] placeholder:text-slate-400 focus:border-[#0057d9] focus:outline-none"
                />
              </div>

              {/* Message */}
              <div>
                <label
                  htmlFor="enquiry-message"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Message <span className="text-[#f45b5b]">*</span>
                </label>
                <textarea
                  id="enquiry-message"
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    enquiryType === "bulk"
                      ? "Tell us your preferred delivery timeline or any invoicing requirements..."
                      : "How can we help with your reading or order?"
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#13223b] placeholder:text-slate-400 focus:border-[#f45b5b] focus:outline-none"
                />
              </div>

              {/* Honeypot field for spam protection */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="enquiry-website">Website</label>
                <input
                  id="enquiry-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteHoneypot}
                  onChange={(e) => setWebsiteHoneypot(e.target.value)}
                />
              </div>

              {/* Error Banner */}
              {status === "error" && feedbackMessage ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                    aria-hidden="true"
                  />
                  <span>{feedbackMessage}</span>
                </div>
              ) : null}

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={status === "submitting"}
                  className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#062863] to-[#0057d9] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:from-[#0a3682] hover:to-[#0d6be8] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057d9]"
                >
                  {status === "submitting" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : status === "error" ? (
                    <span>Retry Sending</span>
                  ) : (
                    <span>Send Enquiry</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
