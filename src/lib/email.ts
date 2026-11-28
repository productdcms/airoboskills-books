import nodemailer from "nodemailer";
import {
  buildEmailJsTemplateParams,
  buildEnquiryEmailDocument,
} from "@/lib/emailjs";

export type EnquiryType = "general" | "book" | "bulk";

export interface EnquiryBookSelection {
  id: string;
  title: string;
  quantity?: number;
}

export interface ValidatedEnquiryPayload {
  enquiryType: EnquiryType;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  address?: string;
  message: string;
  books: EnquiryBookSelection[];
}

export function buildEnquiryEmail(payload: ValidatedEnquiryPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const doc = buildEnquiryEmailDocument(payload);
  return {
    subject: doc.subject,
    text: doc.text,
    html: doc.html,
  };
}

export interface EmailDeliveryResult {
  provider: "emailjs" | "smtp" | "resend";
  messageId: string;
}

export class EmailConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EmailConfigurationError";
  }
}

export async function sendEnquiryEmail(
  payload: ValidatedEnquiryPayload
): Promise<EmailDeliveryResult> {
  const emailJsServiceId = process.env.EMAILJS_SERVICE_ID?.trim();
  const emailJsTemplateId = process.env.EMAILJS_TEMPLATE_ID?.trim();
  const emailJsPublicKey = process.env.EMAILJS_PUBLIC_KEY?.trim();
  const emailJsPrivateKey = process.env.EMAILJS_PRIVATE_KEY?.trim();
  const recipient = process.env.BOOKSTORE_ENQUIRY_EMAIL?.trim();

  if (
    emailJsServiceId &&
    emailJsTemplateId &&
    emailJsPublicKey &&
    emailJsPrivateKey
  ) {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: emailJsServiceId,
        template_id: emailJsTemplateId,
        user_id: emailJsPublicKey,
        accessToken: emailJsPrivateKey,
        template_params: buildEmailJsTemplateParams({
          enquiryType: payload.enquiryType,
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          organization: payload.organization,
          address: payload.address,
          message: payload.message,
          books: payload.books,
          toEmail: recipient || undefined,
        }),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(
        `EmailJS rejected request (${response.status}): ${errorText}`
      );
    }

    return {
      provider: "emailjs",
      messageId: "emailjs-accepted",
    };
  }

  const fromAddress = (
    process.env.EMAIL_FROM ||
    process.env.SMTP_FROM ||
    ""
  ).trim();

  if (!recipient) {
    throw new EmailConfigurationError(
      "EmailJS keys or BOOKSTORE_ENQUIRY_EMAIL are not configured yet."
    );
  }

  if (!fromAddress) {
    throw new EmailConfigurationError(
      "EMAIL_FROM (verified sender address) is not configured on the server."
    );
  }

  const { subject, text, html } = buildEnquiryEmail(payload);

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  if (smtpHost) {
    const port = Number(process.env.SMTP_PORT || "587");
    const secure =
      process.env.SMTP_SECURE === "true" || port === 465;

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port,
      secure,
      auth:
        smtpUser && smtpPass
          ? {
              user: smtpUser,
              pass: smtpPass,
            }
          : undefined,
    });

    const info = await transporter.sendMail({
      from: fromAddress,
      to: recipient,
      replyTo: `${payload.name} <${payload.email}>`,
      subject,
      text,
      html,
    });

    return {
      provider: "smtp",
      messageId: info.messageId || "smtp-accepted",
    };
  }

  if (resendApiKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        reply_to: payload.email,
        subject,
        text,
        html,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      throw new Error(`Email provider rejected request (${response.status}): ${errorText}`);
    }

    const data = (await response.json()) as { id?: string };
    return {
      provider: "resend",
      messageId: data.id || "resend-accepted",
    };
  }

  throw new EmailConfigurationError(
    "No email transport configured. Set SMTP_HOST (with SMTP_USER/SMTP_PASS) or RESEND_API_KEY."
  );
}
