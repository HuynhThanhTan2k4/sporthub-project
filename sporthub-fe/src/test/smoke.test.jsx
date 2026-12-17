import { describe, expect, it } from "vitest";
import { formatCurrencyVnd, formatShortPrice } from "../utils/format-utils";

describe("Frontend Test Harness Smoke Test", () => {
  it("formats VND currency and short slot price accurately", () => {
    expect(formatCurrencyVnd(350000)).toBe("350.000đ");
    expect(formatShortPrice(350000)).toBe("350k");
  });
});
