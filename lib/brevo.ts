type BrevoAttributeValue = string | number | boolean | null | undefined;

interface BrevoContactInput {
  email: string;
  listIds: number[];
  attributes?: Record<string, BrevoAttributeValue>;
}

interface CustomerSyncInput {
  email: string;
  orderDate?: string | Date;
  orderAmount?: number;
  totalOrders?: number;
  totalSpent?: number;
}

interface AffiliateSyncInput {
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  status: "pending" | "active" | "rejected" | "suspended" | "inactive";
}

function apiKey() {
  return process.env.BREVO_API_KEY;
}

function parseListId(value: string | undefined) {
  if (!value) return null;
  const listId = Number(value);
  return Number.isInteger(listId) && listId > 0 ? listId : null;
}

function dateOnly(value: string | Date | undefined) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
}

function cleanAttributes(attributes: Record<string, BrevoAttributeValue> = {}) {
  return Object.fromEntries(
    Object.entries(attributes).filter(([, value]) => {
      if (value === undefined || value === null || value === "") return false;
      if (typeof value === "number" && !Number.isFinite(value)) return false;
      return true;
    }),
  );
}

function looksLikeAttributeError(status: number, body: string) {
  return status === 400 && /attribute|attributes|parameter/i.test(body);
}

export function newsletterListId() {
  return parseListId(process.env.BREVO_LIST_ID);
}

export function customersListId() {
  return parseListId(process.env.BREVO_CUSTOMERS_LIST_ID ?? "5");
}

export function affiliatesListId() {
  return parseListId(process.env.BREVO_AFFILIATES_LIST_ID);
}

export async function upsertBrevoContact({ email, listIds, attributes }: BrevoContactInput) {
  const key = apiKey();
  if (!key) throw new Error("BREVO_API_KEY is not configured");
  if (listIds.length === 0) throw new Error("At least one Brevo list id is required");

  const payload = {
    email: email.trim().toLowerCase(),
    listIds,
    updateEnabled: true,
    attributes: cleanAttributes(attributes),
  };

  const postContact = (body: typeof payload | Omit<typeof payload, "attributes">) =>
    fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        "api-key": key,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(body),
    });

  let res = await postContact(payload);
  if (!res.ok) {
    const body = await res.text();
    if (Object.keys(payload.attributes).length > 0 && looksLikeAttributeError(res.status, body)) {
      console.warn("[brevo] Contact attributes rejected, retrying list sync without attributes:", body);
      res = await postContact({
        email: payload.email,
        listIds: payload.listIds,
        updateEnabled: payload.updateEnabled,
      });
      if (res.ok) return { ok: true, attributesSkipped: true };
      const retryBody = await res.text();
      throw new Error(`Brevo contact sync failed after retry: ${res.status} ${retryBody}`);
    }
    throw new Error(`Brevo contact sync failed: ${res.status} ${body}`);
  }

  return { ok: true, attributesSkipped: false };
}

export async function syncNewsletterContact(email: string) {
  const listId = newsletterListId();
  if (!listId) throw new Error("BREVO_LIST_ID is not configured");

  return upsertBrevoContact({
    email,
    listIds: [listId],
    attributes: {
      NEWSLETTER_OPT_IN: true,
      CUSTOMER_STATUS: "prospect",
      CONTACT_TYPE: "lead",
      FIRST_SOURCE: "newsletter",
    },
  });
}

export async function syncCustomerContact(input: CustomerSyncInput) {
  const listId = customersListId();
  if (!listId) throw new Error("BREVO_CUSTOMERS_LIST_ID is not configured");

  return upsertBrevoContact({
    email: input.email,
    listIds: [listId],
    attributes: {
      CUSTOMER_STATUS: "customer",
      CONTACT_TYPE: "customer",
      LAST_ORDER_DATE: dateOnly(input.orderDate),
      LAST_ORDER_AMOUNT: input.orderAmount,
      TOTAL_ORDERS: input.totalOrders,
      TOTAL_SPENT: input.totalSpent,
    },
  });
}

export async function syncAffiliateContact(input: AffiliateSyncInput) {
  const listId = affiliatesListId();
  if (!listId) {
    console.info("[brevo] BREVO_AFFILIATES_LIST_ID not configured, skipped affiliate contact sync");
    return { ok: true, skipped: true };
  }

  return upsertBrevoContact({
    email: input.email,
    listIds: [listId],
    attributes: {
      CONTACT_TYPE: "affiliate",
      AFFILIATE_STATUS: input.status,
      AFFILIATE_NAME: input.displayName,
      FIRSTNAME: input.firstName,
      LASTNAME: input.lastName,
    },
  });
}
