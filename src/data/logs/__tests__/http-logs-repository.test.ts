import { afterEach, describe, expect, it, vi } from "vitest";
import { createHttpLogsRepository } from "../http-logs-repository";
import { NetworkError } from "../errors";
import { samplePayload } from "./fixtures/sample-payload";

const ENDPOINT = "https://example.test/api/logs";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createHttpLogsRepository", () => {
  it("normalizes the payload on a 200 response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify(samplePayload), { status: 200 }),
    );
    const repo = createHttpLogsRepository(ENDPOINT);
    const entries = await repo.getLogs();
    expect(entries).toHaveLength(8);
    expect(entries[0].resource.serviceName).toBe("checkout-api");
  });

  it("throws an HttpError carrying the status on non-2xx responses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("oops", { status: 500, statusText: "Internal Server Error" }),
    );
    const repo = createHttpLogsRepository(ENDPOINT);
    await expect(repo.getLogs()).rejects.toMatchObject({
      name: "HttpError",
      status: 500,
    });
  });

  it("wraps network failures in NetworkError", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(
      Object.assign(new Error("fetch failed"), { name: "TypeError" }),
    );
    const repo = createHttpLogsRepository(ENDPOINT);
    await expect(repo.getLogs()).rejects.toBeInstanceOf(NetworkError);
  });

  it("re-throws AbortError without wrapping", async () => {
    const abortError = Object.assign(new Error("aborted"), {
      name: "AbortError",
    });
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(abortError);
    const repo = createHttpLogsRepository(ENDPOINT);
    await expect(repo.getLogs()).rejects.toMatchObject({ name: "AbortError" });
  });
});
