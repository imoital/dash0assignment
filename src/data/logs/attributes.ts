import type {
  IAnyValue,
  IKeyValue,
} from "@opentelemetry/otlp-transformer/build/src/common/internal-types";

export function anyValueToJs(value: IAnyValue | undefined): unknown {
  if (!value) return undefined;
  if (value.stringValue != null) return value.stringValue;
  if (value.boolValue != null) return value.boolValue;
  if (value.intValue != null) return value.intValue;
  if (value.doubleValue != null) return value.doubleValue;
  if (value.arrayValue) {
    return value.arrayValue.values.map((v) => anyValueToJs(v));
  }
  if (value.kvlistValue) {
    return attrsToRecord(value.kvlistValue.values);
  }
  if (value.bytesValue !== undefined) {
    if (typeof value.bytesValue === "string") {
      return { __base64__: value.bytesValue };
    }
    return { __base64__: bytesToBase64(value.bytesValue) };
  }
  return undefined;
}

export function attrsToRecord(
  attrs: readonly IKeyValue[],
): Readonly<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  for (const kv of attrs) {
    if (kv.key) out[kv.key] = anyValueToJs(kv.value);
  }
  return out;
}

export function getAttr(
  attrs: readonly IKeyValue[],
  key: string,
): unknown {
  for (const kv of attrs) {
    if (kv.key === key) return anyValueToJs(kv.value);
  }
  return undefined;
}

function bytesToBase64(bytes: Uint8Array): string {
  if (typeof globalThis.Buffer !== "undefined") {
    return globalThis.Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return globalThis.btoa(binary);
}
