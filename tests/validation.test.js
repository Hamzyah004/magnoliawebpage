import { describe, it, expect } from "vitest";
import {
  parseAdminPriceInput,
  validateRegistration,
  isAdminSessionValid,
  verifyAdminCode,
} from "../js/shop-logic.js";

describe("parseAdminPriceInput", () => {
  it.each([
    ["35", "35.00 KM"],
    ["35.5", "35.50 KM"],
    ["35,50", "35.50 KM"],
    ["0.01", "0.01 KM"],
  ])("formats valid input %s to %s", (input, expected) => {
    expect(parseAdminPriceInput(input)).toBe(expected);
  });

  it.each(["0", "-5", "-0.01"])("rejects non-positive price %s", (input) => {
    expect(() => parseAdminPriceInput(input)).toThrow(RangeError);
  });

  it.each(["", "abc", "35 KM extra"])("rejects invalid price format %s", (input) => {
    expect(() => parseAdminPriceInput(input)).toThrow("Invalid price format");
  });
});

describe("validateRegistration", () => {
  const validUser = {
    firstName: "Hamza",
    lastName: "Hodzic",
    email: "hamza@example.com",
    password: "secret",
    confirmPassword: "secret",
  };

  it("accepts valid registration data at the 6-character password boundary", () => {
    expect(validateRegistration(validUser)).toEqual({ valid: true, error: null });
  });

  it("rejects a 5-character password just below the minimum", () => {
    const result = validateRegistration({
      ...validUser,
      password: "12345",
      confirmPassword: "12345",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("najmanje 6 znakova");
  });

  it("rejects mismatched password confirmation", () => {
    const result = validateRegistration({
      ...validUser,
      confirmPassword: "different",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("ne podudaraju");
  });

  it("rejects missing required fields", () => {
    const result = validateRegistration({
      ...validUser,
      firstName: "   ",
    });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("obavezna polja");
  });
});

describe("admin session and 2FA checks", () => {
  it("treats session as valid before expiry and invalid at exact expiry", () => {
    expect(isAdminSessionValid("true", "1000", 999)).toBe(true);
    expect(isAdminSessionValid("true", "1000", 1000)).toBe(false);
    expect(isAdminSessionValid("false", "2000", 1000)).toBe(false);
  });

  it("accepts matching 2FA code up to expiry and rejects expired or wrong codes", () => {
    const stored = { code: "123456", expiry: 5000 };
    expect(verifyAdminCode(" 123456 ", stored, 5000)).toEqual({ ok: true, reason: null });
    expect(verifyAdminCode("123456", stored, 5001)).toEqual({ ok: false, reason: "expired" });
    expect(verifyAdminCode("000000", stored, 4000)).toEqual({ ok: false, reason: "invalid" });
    expect(verifyAdminCode("123456", null, 4000)).toEqual({ ok: false, reason: "expired" });
  });
});
