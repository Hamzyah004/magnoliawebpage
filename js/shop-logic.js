export const SHIPPING_FEE = 11;

export function parsePrice(priceText) {
  if (typeof priceText !== "string" || priceText.trim() === "") {
    return 0;
  }
  const normalized = priceText.replace(/,/g, ".");
  const kmMatch = normalized.match(/(\d+(?:\.\d+)?)\s*KM/i);
  if (kmMatch) {
    return parseFloat(kmMatch[1]);
  }
  const numMatch = normalized.match(/\d+(?:\.\d+)?/);
  return numMatch ? parseFloat(numMatch[0]) : 0;
}

export function calculateCartTotals(cart) {
  if (!Array.isArray(cart)) {
    throw new TypeError("Cart must be an array");
  }
  if (cart.length === 0) {
    return { itemCount: 0, subtotal: 0, shipping: 0, total: 0 };
  }

  let itemCount = 0;
  let subtotal = 0;

  for (const item of cart) {
    if (!Number.isInteger(item.qty) || item.qty <= 0) {
      throw new RangeError("Item quantity must be a positive whole number");
    }
    const unitPrice = parsePrice(item.price);
    itemCount += item.qty;
    subtotal += unitPrice * item.qty;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const shipping = SHIPPING_FEE;
  const total = Math.round((subtotal + shipping) * 100) / 100;

  return { itemCount, subtotal, shipping, total };
}

export function parseAdminPriceInput(rawValue) {
  const cleaned = String(rawValue ?? "").trim().replace(",", ".");
  const match = cleaned.match(/^-?\d+(?:\.\d+)?$/);
  if (!match) {
    throw new Error("Invalid price format");
  }
  const numeric = parseFloat(match[0]);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    throw new RangeError("Price must be greater than 0");
  }
  return `${numeric.toFixed(2)} KM`;
}

export function validateRegistration({ firstName, lastName, email, password, confirmPassword }) {
  if (
    !firstName?.trim() ||
    !lastName?.trim() ||
    !email?.trim() ||
    !password ||
    !confirmPassword
  ) {
    return { valid: false, error: "Molimo popunite sva obavezna polja." };
  }
  if (password.length < 6) {
    return { valid: false, error: "Lozinka mora sadržavati najmanje 6 znakova." };
  }
  if (password !== confirmPassword) {
    return { valid: false, error: "Lozinke se ne podudaraju. Molimo provjerite unos." };
  }
  return { valid: true, error: null };
}

export function isAdminSessionValid(isAdminFlag, expiryTimestamp, now = Date.now()) {
  if (isAdminFlag !== "true") {
    return false;
  }
  const expiry = parseInt(String(expiryTimestamp || "0"), 10);
  return Number.isFinite(expiry) && now < expiry;
}

export function verifyAdminCode(enteredCode, stored, now = Date.now()) {
  if (!stored || !stored.code || now > stored.expiry) {
    return { ok: false, reason: "expired" };
  }
  if (String(enteredCode || "").trim() === String(stored.code)) {
    return { ok: true, reason: null };
  }
  return { ok: false, reason: "invalid" };
}

export function calculateOrderStats(rawOrders) {
  const orders = (rawOrders || []).filter(
    (o) => o.id !== "SYS_PRICE_CONFIG" && o.status !== "SYS_CONFIG"
  );
  const totalOrders = orders.length;
  const newOrders = orders.filter((o) => o.status === "Nova").length;
  const revenue = orders
    .filter((o) => o.status === "Završena")
    .reduce((sum, o) => sum + (parseFloat(o.total) || 0), 0);

  return {
    totalOrders,
    newOrders,
    revenue: Math.round(revenue * 100) / 100,
  };
}

export function formatDescription(text) {
  let t = String(text || "");
  t = t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  t = t.replace(/##\s*(.+?)::/g, '<strong class="modal-h">$1</strong>');
  t = t.replace(/\n\s*\n/g, "<br><br>");
  t = t.replace(/\n/g, "<br>");
  return t;
}

export async function submitOrder(orderData, insertOrder) {
  if (!orderData || !Array.isArray(orderData.items) || orderData.items.length === 0) {
    throw new Error("Order must contain at least one item");
  }
  const totals = calculateCartTotals(orderData.items);
  const payload = {
    ...orderData,
    subtotal: totals.subtotal.toFixed(2),
    shipping: totals.shipping.toFixed(2),
    total: totals.total.toFixed(2),
  };
  const { error } = await insertOrder(payload);
  if (error) {
    throw new Error(`Order submission failed: ${error.message || error}`);
  }
  return payload;
}
