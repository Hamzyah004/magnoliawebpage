import { describe, it, expect, beforeEach, vi } from "vitest";
import { calculateOrderStats, formatDescription, submitOrder } from "../js/shop-logic.js";

describe("calculateOrderStats", () => {
  it("ignores SYS_PRICE_CONFIG and counts revenue only from completed orders", () => {
    const rows = [
      { id: "SYS_PRICE_CONFIG", status: "SYS_CONFIG", total: "0.00" },
      { id: "ORD-001", status: "Nova", total: "41.00" },
      { id: "ORD-002", status: "Završena", total: "36.50" },
      { id: "ORD-003", status: "Završena", total: "24.50" },
    ];

    expect(calculateOrderStats(rows)).toEqual({
      totalOrders: 3,
      newOrders: 1,
      revenue: 61,
    });
  });

  it("returns zeros for an empty order list", () => {
    expect(calculateOrderStats([])).toEqual({
      totalOrders: 0,
      newOrders: 0,
      revenue: 0,
    });
  });
});

describe("formatDescription", () => {
  it("escapes HTML tags and converts section headings and newlines", () => {
    const raw = "<script>alert(1)</script>\n\n## Namjena::\nZa sve tipove kože";
    const html = formatDescription(raw);

    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain('<strong class="modal-h">Namjena</strong>');
    expect(html).toContain("<br><br>");
  });
});

describe("submitOrder", () => {
  let insertOrder;

  beforeEach(() => {
    insertOrder = vi.fn();
  });

  it("computes totals and sends the order to the database client", async () => {
    insertOrder.mockResolvedValue({ error: null });

    const result = await submitOrder(
      {
        id: "ORD-123456",
        customer: "Hamza Hodzic",
        items: [{ name: "Night Cream", price: "30.00 KM", qty: 2 }],
      },
      insertOrder
    );

    expect(insertOrder).toHaveBeenCalledTimes(1);
    expect(result.subtotal).toBe("60.00");
    expect(result.shipping).toBe("11.00");
    expect(result.total).toBe("71.00");
    expect(insertOrder).toHaveBeenCalledWith(result);
  });

  it("throws when the external database returns an error", async () => {
    insertOrder.mockResolvedValue({ error: { message: "connection lost" } });

    await expect(
      submitOrder(
        {
          id: "ORD-999999",
          customer: "Hamza",
          items: [{ name: "Njega Usana", price: "7.00 KM", qty: 1 }],
        },
        insertOrder
      )
    ).rejects.toThrow("connection lost");
  });

  it("rejects an order with no items without calling the database", async () => {
    await expect(submitOrder({ id: "ORD-000000", items: [] }, insertOrder)).rejects.toThrow(
      "at least one item"
    );
    expect(insertOrder).not.toHaveBeenCalled();
  });
});
