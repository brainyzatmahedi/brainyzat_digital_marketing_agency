import { z } from "zod";
import { consumeContactRequest, hashRequestIp } from "@/lib/contactRateLimit";
import {
  contactSchema,
  type ContactInput,
  type ContactResponse,
} from "@/lib/contactSchema";
import { connectDb } from "@/lib/db";
import { notifyLead } from "@/lib/notifyLead";
import { Lead } from "@/models/Lead";

export const runtime = "nodejs";

const maxBytes = 24 * 1024;

function response(body: ContactResponse, status = 200, headers?: HeadersInit) {
  return Response.json(body, { status, headers });
}

function invalid(error: z.ZodError<ContactInput>) {
  return response(
    {
      ok: false,
      error: "Check the highlighted fields and try again.",
      fields: z.flattenError(error).fieldErrors,
    },
    400,
  );
}

async function readPayload(request: Request) {
  const reader = request.body?.getReader();
  if (!reader)
    return response({ ok: false, error: "Send a JSON contact form." }, 400);

  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.length;
      if (bytes > maxBytes) {
        await reader.cancel();
        return response(
          { ok: false, error: "The submission is too large." },
          413,
        );
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    const payload: unknown = JSON.parse(text + decoder.decode());
    return { payload };
  } catch {
    return response(
      { ok: false, error: "Send a valid JSON contact form." },
      400,
    );
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const mediaType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (mediaType !== "application/json") {
    return response(
      { ok: false, error: "Send the form as application/json." },
      415,
    );
  }

  const body = await readPayload(request);
  if (body instanceof Response) return body;
  const { payload } = body;

  if (
    typeof payload === "object" &&
    payload !== null &&
    "website" in payload &&
    typeof payload.website === "string" &&
    payload.website.length > 0
  ) {
    return response({ ok: true });
  }

  const submission = contactSchema.safeParse(payload);

  try {
    const ipHash = hashRequestIp(request.headers);
    await connectDb();
    const quota = await consumeContactRequest(ipHash);

    if (!quota.allowed) {
      return response(
        { ok: false, error: "Too many submissions. Please try again later." },
        429,
        { "Retry-After": String(quota.retryAfter) },
      );
    }
    if (!submission.success) return invalid(submission.error);

    const { name, email, phone, service, message } = submission.data;
    const lead = await Lead.create({
      name,
      email,
      phone: phone || undefined,
      service,
      message,
      ipHash,
      userAgent: request.headers.get("user-agent")?.slice(0, 512) ?? "",
    });
    await notifyLead(submission.data, lead._id.toHexString());
    return response({ ok: true });
  } catch {
    if (!submission.success) return invalid(submission.error);
    console.error("Contact submission could not be saved.");
    return response(
      {
        ok: false,
        error:
          "We couldn’t send your message. Try again or contact us by email.",
      },
      503,
    );
  }
}
