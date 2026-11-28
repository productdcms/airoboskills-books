export type EmailJsEnquiryType = "general" | "book" | "bulk";

export interface EmailJsBookSelection {
  id: string;
  title: string;
  quantity?: number;
}

export interface EmailJsConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
  toEmail?: string;
}

export interface EnquiryPayloadInput {
  enquiryType: EmailJsEnquiryType;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  address?: string;
  message: string;
  books: EmailJsBookSelection[];
  toEmail?: string;
}

const PLACEHOLDER_VALUES = new Set([
  "",
  "your_service_id",
  "your_template_id",
  "your_public_key",
  "service_xxxxxxx",
  "template_xxxxxxx",
]);

function cleanEnvValue(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";
  if (PLACEHOLDER_VALUES.has(trimmed.toLowerCase())) {
    return "";
  }
  return trimmed;
}

export function getClientEmailJsConfig(): EmailJsConfig | null {
  const serviceId = cleanEnvValue(process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID);
  const templateId = cleanEnvValue(process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID);
  const publicKey = cleanEnvValue(process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY);
  const toEmail = cleanEnvValue(process.env.NEXT_PUBLIC_BOOKSTORE_ENQUIRY_EMAIL);

  if (!serviceId || !templateId || !publicKey) {
    return null;
  }

  return {
    serviceId,
    templateId,
    publicKey,
    toEmail: toEmail || undefined,
  };
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function generateOrderReference(date = new Date()): string {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `NGM-${yy}${mm}${dd}-${suffix}`;
}

function formatReceivedTimestamp(date = new Date()): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  let hours = date.getHours();
  const mins = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12 || 12;
  return `${day} ${month} ${year}, ${hours}:${mins} ${ampm}`;
}

function shortBookLabel(title: string): string {
  return title.replace(/^NextGen Minds\s*[—–-]\s*/i, "").trim() || title;
}

const ENQUIRY_TYPE_LABELS: Record<EmailJsEnquiryType, string> = {
  general: "General Enquiry",
  book: "Book Enquiry",
  bulk: "Bulk Order",
};

const EYEBROW_LABELS: Record<EmailJsEnquiryType, string> = {
  general: "NEW GENERAL ENQUIRY",
  book: "NEW BOOK ENQUIRY",
  bulk: "NEW BULK ORDER",
};

const HEADER_TAG_LABELS: Record<EmailJsEnquiryType, string> = {
  general: "General enquiry",
  book: "Book enquiry",
  bulk: "Order enquiry",
};

export function buildEnquiryEmailDocument(params: EnquiryPayloadInput): {
  orderRef: string;
  subject: string;
  headline: string;
  receivedLine: string;
  text: string;
  html: string;
  templateParams: Record<string, string | number>;
} {
  const now = new Date();
  const orderRef = generateOrderReference(now);
  const formattedTime = formatReceivedTimestamp(now);
  const receivedLine = `Received ${formattedTime} from the NextGen Minds website.`;

  const typeLabel = ENQUIRY_TYPE_LABELS[params.enquiryType];
  const eyebrow = EYEBROW_LABELS[params.enquiryType];
  const headerTag = HEADER_TAG_LABELS[params.enquiryType];

  const actor = params.organization?.trim() || params.name;
  const totalCopies =
    params.enquiryType === "bulk"
      ? params.books.reduce((sum, b) => sum + (b.quantity ?? 0), 0)
      : params.books.length;

  let headline = `${actor} sent a general enquiry`;
  if (params.enquiryType === "bulk" && params.books.length === 1) {
    const qty = params.books[0].quantity ?? 1;
    headline = `${actor} wants ${qty} ${qty === 1 ? "copy" : "copies"} of ${shortBookLabel(
      params.books[0].title
    )}`;
  } else if (params.enquiryType === "bulk" && params.books.length > 1) {
    headline = `${actor} wants ${totalCopies} copies across ${params.books.length} grades`;
  } else if (params.enquiryType === "book" && params.books.length > 0) {
    headline = `${actor} enquired about ${shortBookLabel(params.books[0].title)}`;
  }

  const bookLines =
    params.books.length > 0
      ? params.books.map((b) =>
          params.enquiryType === "bulk" && b.quantity
            ? `${b.title} (Qty: ${b.quantity})`
            : b.title
        )
      : ["General / Series Enquiry"];

  const bookDetails = bookLines.join(", ");

  const subject =
    params.books.length > 0
      ? `[${typeLabel}] ${params.books[0].title}${
          params.books.length > 1 ? ` + ${params.books.length - 1} more` : ""
        } — ${actor} (${orderRef})`
      : `[${typeLabel}] from ${actor} (${orderRef})`;

  const phoneVal = params.phone?.trim() || "";
  const orgVal = params.organization?.trim() || "";
  const addressVal = params.address?.trim() || "";

  const textLines = [
    `AiRoboskills — ${headerTag} (${orderRef})`,
    "========================================",
    eyebrow,
    headline,
    receivedLine,
    "",
    "Book / Order Summary:",
    ...bookLines.map((line) => `  - ${line}`),
    ...(params.enquiryType === "bulk" ? [`  Total Quantity: ${totalCopies} copies`] : []),
    "",
    "Contact & Delivery Details:",
    `  Name: ${params.name}`,
    `  School / Business: ${orgVal || "Not given"}`,
    `  Phone: ${phoneVal || "Not given"}`,
    `  Email: ${params.email}`,
    `  Delivery Address: ${addressVal || "Not given"}`,
    "",
    "Message:",
    params.message,
  ];

  // Summary card right column & left column HTML
  let summaryLeftHtml = "";
  let summaryRightLabel = "Quantity";
  let summaryRightValue = "";

  if (params.books.length === 0) {
    summaryLeftHtml = `<div style="font-size:15px;font-weight:700;color:#0f172a;line-height:1.4;">NextGen Minds Series</div>`;
    summaryRightLabel = "Type";
    summaryRightValue = escapeHtml(typeLabel);
  } else if (params.books.length === 1) {
    const single = params.books[0];
    summaryLeftHtml = `<div style="font-size:15px;font-weight:700;color:#0f172a;line-height:1.4;">${escapeHtml(
      single.title
    )}</div>`;
    if (params.enquiryType === "bulk" && single.quantity) {
      summaryRightValue = `${single.quantity} ${single.quantity === 1 ? "copy" : "copies"}`;
    } else {
      summaryRightLabel = "Enquiry";
      summaryRightValue = "Single Title";
    }
  } else {
    summaryLeftHtml = params.books
      .map(
        (b) =>
          `<div style="font-size:14px;font-weight:700;color:#0f172a;line-height:1.5;">${escapeHtml(
            b.title
          )}${
            params.enquiryType === "bulk" && b.quantity
              ? ` <span style="font-weight:600;color:#0057d9;">(${b.quantity} copies)</span>`
              : ""
          }</div>`
      )
      .join("");
    summaryRightValue = `${totalCopies} copies`;
  }

  const mapsLink = addressVal
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressVal)}`
    : "";

  const detailRows: { label: string; valueHtml: string }[] = [
    {
      label: orgVal ? "School / Business" : "Name",
      valueHtml: `<span style="font-weight:700;color:#0f172a;">${escapeHtml(
        orgVal || params.name
      )}</span>`,
    },
    ...(orgVal
      ? [
          {
            label: "Contact person",
            valueHtml: `<span style="color:#0f172a;">${escapeHtml(params.name)}</span>`,
          },
        ]
      : []),
    {
      label: "Phone",
      valueHtml: phoneVal
        ? `<a href="tel:${escapeHtml(
            phoneVal.replace(/\s+/g, "")
          )}" style="color:#0057d9;font-weight:700;text-decoration:none;">${escapeHtml(
            phoneVal
          )}</a>`
        : `<span style="color:#334155;">Not given</span>`,
    },
    {
      label: "Email",
      valueHtml: `<a href="mailto:${escapeHtml(
        params.email
      )}" style="color:#0057d9;font-weight:600;text-decoration:none;">${escapeHtml(
        params.email
      )}</a>`,
    },
    {
      label: "Deliver to",
      valueHtml: addressVal
        ? `<div style="color:#0f172a;line-height:1.55;">${escapeHtml(
            addressVal
          )}</div><div style="margin-top:4px;"><a href="${escapeHtml(
            mapsLink
          )}" target="_blank" rel="noopener noreferrer" style="color:#0057d9;font-size:13px;font-weight:600;text-decoration:underline;">Open pin in Maps</a></div>`
        : `<span style="color:#334155;">Not given</span>`,
    },
    {
      label: "Message",
      valueHtml: `<div style="color:#0f172a;line-height:1.55;white-space:pre-wrap;">${escapeHtml(
        params.message
      )}</div>`,
    },
  ];

  const detailRowsHtml = detailRows
    .map(
      (row, index) => `
      <tr>
        <td valign="top" style="padding:12px 12px 12px 0;width:150px;font-size:13.5px;color:#64748b;${
          index < detailRows.length - 1 ? "border-bottom:1px solid #e2e8f0;" : ""
        }">${escapeHtml(row.label)}</td>
        <td valign="top" style="padding:12px 0;font-size:14px;${
          index < detailRows.length - 1 ? "border-bottom:1px solid #e2e8f0;" : ""
        }">${row.valueHtml}</td>
      </tr>`
    )
    .join("");

  const html = `
<div style="margin:0;padding:24px 12px;background-color:#f4f7fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#ffffff;border:1px solid #dbe5f2;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="padding:22px 28px;border-bottom:1px solid #e2e8f0;background-color:#ffffff;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td valign="middle">
              <div style="font-size:21px;font-weight:800;letter-spacing:-0.02em;line-height:1.1;">
                <span style="color:#062863;">AiRobo</span><span style="color:#12b5b0;">skills</span>
              </div>
              <div style="margin-top:2px;font-size:10px;font-weight:600;letter-spacing:0.06em;color:#64748b;">
                LEARN &bull; INNOVATE &bull; AUTOMATE &bull; SUCCEED
              </div>
            </td>
            <td valign="middle" align="right" style="text-align:right;">
              <div style="font-size:12px;color:#64748b;">${escapeHtml(headerTag)}</div>
              <div style="margin-top:2px;font-size:13px;font-weight:700;color:#0f172a;letter-spacing:0.02em;">${escapeHtml(
                orderRef
              )}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:28px 28px 24px 28px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#0057d9;">
          ${escapeHtml(eyebrow)}
        </div>
        <h1 style="margin:8px 0 6px 0;font-size:22px;font-weight:800;line-height:1.25;color:#0f172a;">
          ${escapeHtml(headline)}
        </h1>
        <p style="margin:0 0 22px 0;font-size:13.5px;color:#64748b;line-height:1.45;">
          ${escapeHtml(receivedLine)}
        </p>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #dbe5f2;border-radius:10px;border-collapse:separate;overflow:hidden;margin-bottom:26px;">
          <tr>
            <td valign="top" style="padding:14px 18px;width:54%;border-right:1px solid #dbe5f2;background-color:#fafcff;">
              <div style="font-size:12px;color:#64748b;margin-bottom:4px;">${
                params.books.length > 1 ? "Books" : "Book"
              }</div>
              ${summaryLeftHtml}
            </td>
            <td valign="top" style="padding:14px 18px;width:46%;background-color:#ffffff;">
              <div style="font-size:12px;color:#64748b;margin-bottom:4px;">${escapeHtml(
                summaryRightLabel
              )}</div>
              <div style="font-size:15px;font-weight:700;color:#0f172a;line-height:1.4;">${escapeHtml(
                summaryRightValue
              )}</div>
            </td>
          </tr>
        </table>

        <div style="font-size:14px;font-weight:700;color:#0f172a;margin-bottom:8px;">
          Customer &amp; order details
        </div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #e2e8f0;border-collapse:collapse;">
          ${detailRowsHtml}
        </table>
      </td>
    </tr>
  </table>
</div>`.trim();

  const text = textLines.join("\n");

  const templateParams: Record<string, string | number> = {
    order_ref: orderRef,
    header_tag: headerTag,
    eyebrow,
    headline,
    received_at: receivedLine,
    enquiry_type: typeLabel,
    name: params.name,
    from_name: params.name,
    contact_name: params.name,
    business_name: orgVal || params.name,
    email: params.email,
    from_email: params.email,
    reply_to: params.email,
    phone: phoneVal || "Not given",
    organization: orgVal || params.name,
    address: addressVal || "Not given",
    maps_url: mapsLink,
    maps_link_text: addressVal ? "Open pin in Maps" : "",
    book_col_label: params.books.length > 1 ? "Books" : "Book",
    book_details: bookDetails,
    qty_col_label: summaryRightLabel,
    qty_display: summaryRightValue,
    total_copies: totalCopies,
    subject,
    title: subject,
    time: formattedTime,
    raw_message: params.message,
    message: text,
    email_html: html,
  };

  if (params.toEmail) {
    templateParams.to_email = params.toEmail;
  }

  return {
    orderRef,
    subject,
    headline,
    receivedLine,
    text,
    html,
    templateParams,
  };
}

export function buildEmailJsTemplateParams(
  params: EnquiryPayloadInput
): Record<string, string | number> {
  return buildEnquiryEmailDocument(params).templateParams;
}
