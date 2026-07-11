import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Flutterwave-supported country codes for bank listing.
const FLW_COUNTRIES = ["NG", "GH", "KE", "ZA", "UG", "TZ"] as const;

type Bank = { code: string; name: string };

// In-memory cache (per worker instance) — 24h TTL.
const bankCache = new Map<string, { at: number; banks: Bank[] }>();
const nameCache = new Map<string, { at: number; name: string | null }>();
const TTL = 24 * 60 * 60 * 1000;

export const listBanks = createServerFn({ method: "POST" })
  .inputValidator((d: { country: string }) => z.object({ country: z.string().length(2) }).parse(d))
  .handler(async ({ data }) => {
    const country = data.country.toUpperCase();
    if (!(FLW_COUNTRIES as readonly string[]).includes(country)) {
      return { supported: false, banks: [] as Bank[] };
    }
    const cached = bankCache.get(country);
    if (cached && Date.now() - cached.at < TTL) {
      return { supported: true, banks: cached.banks };
    }
    const key = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!key) return { supported: false, banks: [] as Bank[], error: "Bank provider not configured" };

    const res = await fetch(`https://api.flutterwave.com/v3/banks/${country}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!res.ok) {
      return { supported: false, banks: [] as Bank[], error: `Bank list unavailable (${res.status})` };
    }
    const json = (await res.json()) as { data?: Array<{ code: string; name: string }> };
    const banks: Bank[] = (json.data ?? [])
      .map((b) => ({ code: b.code, name: b.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
    bankCache.set(country, { at: Date.now(), banks });
    return { supported: true, banks };
  });

export const resolveBankAccount = createServerFn({ method: "POST" })
  .inputValidator((d: { country: string; bankCode: string; accountNumber: string }) =>
    z
      .object({
        country: z.string().length(2),
        bankCode: z.string().min(1).max(20),
        accountNumber: z.string().min(6).max(20),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const country = data.country.toUpperCase();
    // Flutterwave account resolve is reliable for Nigeria (NIBSS lookup).
    if (country !== "NG") {
      return {
        resolved: false as const,
        reason: "Automatic name lookup is only available for Nigeria. Please enter the recipient's name manually.",
      };
    }
    const acct = data.accountNumber.replace(/\D/g, "");
    if (acct.length !== 10) {
      return { resolved: false as const, reason: "Nigerian bank account numbers must be exactly 10 digits." };
    }
    const cacheKey = `${country}:${data.bankCode}:${acct}`;
    const cached = nameCache.get(cacheKey);
    if (cached && Date.now() - cached.at < TTL) {
      return cached.name
        ? { resolved: true as const, name: cached.name }
        : { resolved: false as const, reason: "Account not found or does not exist at this bank." };
    }
    const key = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!key) return { resolved: false as const, reason: "Bank provider not configured." };

    const res = await fetch("https://api.flutterwave.com/v3/accounts/resolve", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ account_number: acct, account_bank: data.bankCode }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      status?: string;
      message?: string;
      data?: { account_name?: string; account_number?: string };
    };
    if (!res.ok || json.status !== "success" || !json.data?.account_name) {
      nameCache.set(cacheKey, { at: Date.now(), name: null });
      return {
        resolved: false as const,
        reason: json.message || "Account not found at this bank. Double-check the number and bank.",
      };
    }
    nameCache.set(cacheKey, { at: Date.now(), name: json.data.account_name });
    return { resolved: true as const, name: json.data.account_name };
  });
