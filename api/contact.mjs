const maxBodyLength = 40_000;

function result(status, code, headers) {
  return Response.json({ code }, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

export default {
  async fetch(request) {
    if (request.method !== "POST") {
      return result(405, "method_not_allowed", { Allow: "POST" });
    }
    if (request.headers.get("sec-fetch-site") === "cross-site") {
      return result(403, "cross_site_request");
    }
    if (request.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
      return result(415, "unsupported_content_type");
    }
    if (Number(request.headers.get("content-length")) > maxBodyLength) {
      return result(413, "body_too_large");
    }

    const body = await request.text();
    if (body.length > maxBodyLength) return result(413, "body_too_large");

    const fields = new URLSearchParams(body);
    if (fields.get("bot-field")) return result(200, "accepted");

    const name = fields.get("name")?.trim();
    const email = fields.get("email")?.trim();
    const message = fields.get("message")?.trim();
    if (!name || name.length > 120 || !email || email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message || message.length > 3000) {
      return result(400, "invalid_fields");
    }

    const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
    if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
      return result(503, "contact_unavailable");
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: CONTACT_FROM_EMAIL,
          to: [CONTACT_TO_EMAIL],
          reply_to: email,
          subject: "Novo contato pelo portfólio",
          text: ["Nome: " + name, "E-mail: " + email, "", message].join("\n"),
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        console.error("Contact email provider status:", response.status);
        return result(502, "delivery_failed");
      }
      return result(200, "accepted");
    } catch {
      return result(502, "delivery_failed");
    }
  },
};
