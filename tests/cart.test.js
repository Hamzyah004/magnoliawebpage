import { describe, it, expect, beforeEach } from "vitest";
import { parsePrice, calculateCartTotals, SHIPPING_FEE } from "../js/shop-logic.js";

describe("parsePrice", () => {
  it.each([
    ["30.00 KM", 30],
    ["7.00 KM", 7],
    ["19,95 KM", 19.95],
    ["100ml - 15.00 KM | 200ml - 25.00KM", 15],
    ["25", 25],
    ["", 0],
    ["besplatno", 0],
    [null, 0],
  ])("parses %s into %s", (input, expected) => {
    expect(parsePrice(input)).toBe(expected);
  });
});

describe("calculateCartTotals", () => {
  let cart;

  beforeEach(() => {
    cart = [
      { name: "Night Cream", price: "30.00 KM", qty: 1 },
      { name: "Njega Usana", price: "7.00 KM", qty: 2 },
    ];
  });

  it("returns zeros with no shipping for an empty cart", () => {
    expect(calculateCartTotals([])).toEqual({
      itemCount: 0,
      subtotal: 0,
      shipping: 0,
      total: 0,
    });
  });

  it("calculates item count, subtotal, shipping, and total", () => {
    expect(calculateCartTotals(cart)).toEqual({
      itemCount: 3,
      subtotal: 44,
      shipping: SHIPPING_FEE,
      total: 55,
    });
  });

  it("keeps cents accurate when rounding decimal prices", () => {
    const decimalCart = [{ name: "Serum", price: "19.99 KM", qty: 3 }];
    expect(calculateCartTotals(decimalCart)).toEqual({
      itemCount: 3,
      subtotal: 59.97,
      shipping: 11,
      total: 70.97,
    });
  });

  it("throws when quantity is 0 or negative", () => {
    expect(() => calculateCartTotals([{ name: "Cream", price: "20.00 KM", qty: 0 }])).toThrow(
      RangeError
    );
    expect(() => calculateCartTotals([{ name: "Cream", price: "20.00 KM", qty: -2 }])).toThrow(
      RangeError
    );
  });

  it("throws when cart is not an array", () => {
    expect(() => calculateCartTotals(null)).toThrow(TypeError);
  });
});
