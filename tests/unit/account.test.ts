import { describe, expect, it } from "vitest";
import {
  accountErrorMessage,
  safeReturnPath,
  savedItemSchema,
  signInHref,
} from "@/lib/validations/account";

describe("return path after signing in", () => {
  it("keeps paths on this site", () => {
    expect(safeReturnPath("/hikes/shivapuri-peak")).toBe(
      "/hikes/shivapuri-peak",
    );
    expect(safeReturnPath("/explore?hike=all#map")).toBe(
      "/explore?hike=all#map",
    );
  });

  it.each([
    undefined,
    ["/saved"],
    "",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "javascript:alert(1)",
  ])("refuses %j", (value) => {
    expect(safeReturnPath(value)).toBe("/account");
  });

  it("survives the trip through a sign-in link", () => {
    const next = new URL(signInHref("/a?b=1&c=2"), "http://x").searchParams;
    expect(next.get("next")).toBe("/a?b=1&c=2");
  });
});

describe("saved items", () => {
  it("accepts only known kinds and well-formed slugs", () => {
    const item = { kind: "hike", slug: "shivapuri-peak", saved: true };
    expect(savedItemSchema.safeParse(item).success).toBe(true);
    for (const bad of [
      { ...item, kind: "user" },
      { ...item, slug: "../admin" },
      { ...item, saved: "yes" },
    ])
      expect(savedItemSchema.safeParse(bad).success).toBe(false);
  });
});

describe("account errors", () => {
  it("doesn't reveal which of email or password was wrong", () => {
    const message = accountErrorMessage({
      code: "INVALID_EMAIL_OR_PASSWORD",
      status: 401,
    });
    expect(message).toMatch(/email and password/);
  });

  it("explains rate limits and unknown failures", () => {
    expect(accountErrorMessage({ status: 429 })).toMatch(/Wait a minute/);
    expect(accountErrorMessage({ status: 500 })).toMatch(/our side/);
  });
});
