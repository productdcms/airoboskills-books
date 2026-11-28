import { NextRequest, NextResponse } from "next/server";
import { BOOKS_CATALOG, getBookById } from "@/data/catalog";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  EmailConfigurationError,
  EnquiryBookSelection,
  EnquiryType,
  sendEnquiryEmail,
  ValidatedEnquiryPayload,
} from "@/lib/email";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_TYPES = new Set<EnquiryType>(["general", "book", "bulk"]);

interface IncomingBookItem {
  id?: unknown;
  quantity?: unknown;
}

interface IncomingBody {
  enquiryType?: unknown;
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  organization?: unknown;
  address?: unknown;
  message?: unknown;
  books?: unknown;
  website?: unknown; // Honeypot field
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim() || "unknown";
  }
  return req.headers.get("x-real-ip")?.trim() || "local";
}

function sanitizeLine(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, maxLength);
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`enquiry:${ip}`, 8, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many enquiries submitted. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: IncomingBody;
  try {
    body = (await req.json()) as IncomingBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Honeypot spam check: hidden field must remain empty
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json(
      { error: "Submission rejected by spam protection." },
      { status: 400 }
    );
  }

  const enquiryType = body.enquiryType as EnquiryType;
  if (!VALID_TYPES.has(enquiryType)) {
    return NextResponse.json(
      { error: "Please choose a valid enquiry type." },
      { status: 400 }
    );
  }

  const name = sanitizeLine(body.name, 120);
  const email = sanitizeLine(body.email, 180).toLowerCase();
  const phone = sanitizeLine(body.phone, 40);
  const organization = sanitizeLine(body.organization, 160);
  const address = sanitizeLine(body.address, 400);
  const message =
    typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";

  if (name.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name." },
      { status: 400 }
    );
  }

  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (message.length < 5) {
    return NextResponse.json(
      { error: "Please include a short message (at least 5 characters)." },
      { status: 400 }
    );
  }

  const rawBooks = Array.isArray(body.books)
    ? (body.books as IncomingBookItem[])
    : [];

  const validatedBooks: EnquiryBookSelection[] = [];
  const seenIds = new Set<string>();

  for (const item of rawBooks) {
    if (!item || typeof item.id !== "string") continue;
    const book = getBookById(item.id);
    if (!book || seenIds.has(book.id)) continue;
    seenIds.add(book.id);

    if (enquiryType === "bulk") {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 100000) {
        return NextResponse.json(
          {
            error: `Please enter a valid positive quantity (1–100,000) for "${book.title}".`,
          },
          { status: 400 }
        );
      }
      validatedBooks.push({ id: book.id, title: book.title, quantity: qty });
    } else {
      validatedBooks.push({ id: book.id, title: book.title });
    }
  }

  if (enquiryType === "book" && validatedBooks.length === 0) {
    return NextResponse.json(
      { error: "Please select the book you are enquiring about." },
      { status: 400 }
    );
  }

  if (enquiryType === "bulk" && validatedBooks.length === 0) {
    return NextResponse.json(
      {
        error:
          "Please select at least one book title and quantity for your bulk order.",
      },
      { status: 400 }
    );
  }

  // Ensure catalog isn't empty in edge cases
  if (BOOKS_CATALOG.length === 0 && enquiryType !== "general") {
    return NextResponse.json(
      { error: "No catalog titles are currently available." },
      { status: 400 }
    );
  }

  const payload: ValidatedEnquiryPayload = {
    enquiryType,
    name,
    email,
    phone: phone || undefined,
    organization: organization || undefined,
    address: address || undefined,
    message,
    books: validatedBooks,
  };

  try {
    const result = await sendEnquiryEmail(payload);
    return NextResponse.json({
      ok: true,
      provider: result.provider,
      messageId: result.messageId,
      message: "Your enquiry has been sent successfully.",
    });
  } catch (err) {
    if (err instanceof EmailConfigurationError) {
      return NextResponse.json(
        {
          error:
            "EmailJS is not configured yet. Set NEXT_PUBLIC_EMAILJS_SERVICE_ID, NEXT_PUBLIC_EMAILJS_TEMPLATE_ID, and NEXT_PUBLIC_EMAILJS_PUBLIC_KEY in .env.local (or server EmailJS / SMTP / Resend keys).",
          code: "EMAIL_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    console.error("Failed to send bookstore enquiry email:", err);
    return NextResponse.json(
      {
        error:
          "We could not deliver your enquiry at the moment. Your details have been kept—please retry.",
      },
      { status: 502 }
    );
  }
}
