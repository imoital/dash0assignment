import { describe, expect, it } from "vitest";
import type { IAnyValue, IKeyValue } from "@opentelemetry/otlp-transformer/build/src/common/internal-types";
import { anyValueToJs, attrsToRecord, getAttr } from "../attributes";

describe("anyValueToJs", () => {
  it("returns undefined for missing values", () => {
    expect(anyValueToJs(undefined)).toBeUndefined();
    expect(anyValueToJs({})).toBeUndefined();
  });

  it("decodes scalar variants", () => {
    expect(anyValueToJs({ stringValue: "hi" })).toBe("hi");
    expect(anyValueToJs({ boolValue: true })).toBe(true);
    expect(anyValueToJs({ boolValue: false })).toBe(false);
    expect(anyValueToJs({ intValue: 42 })).toBe(42);
    expect(anyValueToJs({ doubleValue: 3.14 })).toBe(3.14);
  });

  it("treats null fields as missing rather than as the value", () => {
    expect(anyValueToJs({ stringValue: null })).toBeUndefined();
    expect(anyValueToJs({ intValue: null })).toBeUndefined();
  });

  it("recursively decodes arrayValue", () => {
    const v: IAnyValue = {
      arrayValue: {
        values: [
          { stringValue: "a" },
          { intValue: 1 },
          { boolValue: false },
        ],
      },
    };
    expect(anyValueToJs(v)).toEqual(["a", 1, false]);
  });

  it("recursively decodes kvlistValue and arrays of kvlists (nested)", () => {
    const v: IAnyValue = {
      kvlistValue: {
        values: [
          { key: "name", value: { stringValue: "alice" } },
          {
            key: "addresses",
            value: {
              arrayValue: {
                values: [
                  {
                    kvlistValue: {
                      values: [
                        { key: "city", value: { stringValue: "Lisbon" } },
                      ],
                    },
                  },
                ],
              },
            },
          },
        ],
      },
    };
    expect(anyValueToJs(v)).toEqual({
      name: "alice",
      addresses: [{ city: "Lisbon" }],
    });
  });

  it("preserves bytesValue (base64 string passthrough)", () => {
    expect(anyValueToJs({ bytesValue: "aGVsbG8=" })).toEqual({
      __base64__: "aGVsbG8=",
    });
  });

  it("encodes Uint8Array bytesValue to base64", () => {
    const bytes = new Uint8Array([104, 105]);
    expect(anyValueToJs({ bytesValue: bytes })).toEqual({
      __base64__: "aGk=",
    });
  });
});

describe("attrsToRecord / getAttr", () => {
  const attrs: IKeyValue[] = [
    { key: "service.name", value: { stringValue: "checkout" } },
    { key: "ok", value: { boolValue: true } },
  ];

  it("turns IKeyValue[] into a plain JS record", () => {
    expect(attrsToRecord(attrs)).toEqual({
      "service.name": "checkout",
      ok: true,
    });
  });

  it("looks up a single attribute by key", () => {
    expect(getAttr(attrs, "service.name")).toBe("checkout");
    expect(getAttr(attrs, "missing")).toBeUndefined();
  });
});
