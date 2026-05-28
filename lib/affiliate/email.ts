interface BrevoEmail {
  to: { email: string; name?: string }[];
  subject: string;
  htmlContent: string;
}

export async function sendBrevoEmail(message: BrevoEmail) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME ?? "Blazed Outfitters";
  if (!apiKey || !senderEmail) {
    console.info("[affiliate-email] Brevo not configured, skipped:", message.subject);
    return { skipped: true };
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      ...message,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo email failed: ${res.status} ${body}`);
  }
  return res.json();
}
