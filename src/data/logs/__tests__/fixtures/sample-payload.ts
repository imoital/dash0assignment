import type { IExportLogsServiceRequest } from "@opentelemetry/otlp-transformer/build/src/logs/internal-types";

const NANO_2024_01_15 = "1705320000000000000";

const NANO_FAR_FUTURE = "3155760000000000000";

export const samplePayload: IExportLogsServiceRequest = {
  resourceLogs: [
    {
      resource: {
        attributes: [
          { key: "service.name", value: { stringValue: "checkout-api" } },
          { key: "service.namespace", value: { stringValue: "shop" } },
          { key: "service.version", value: { stringValue: "1.4.2" } },
          { key: "host.name", value: { stringValue: "ip-10-0-0-12" } },
          { key: "deployment.environment", value: { stringValue: "prod" } },
        ],
        droppedAttributesCount: 0,
      },
      scopeLogs: [
        {
          scope: {
            name: "@org/checkout",
            version: "2.0.0",
            attributes: [
              { key: "scope.kind", value: { stringValue: "instrumentation" } },
            ],
            droppedAttributesCount: 0,
          },
          logRecords: [
            {
              timeUnixNano: NANO_2024_01_15,
              observedTimeUnixNano: NANO_2024_01_15,
              severityNumber: 9,
              severityText: "INFO",
              body: { stringValue: "Order accepted" },
              attributes: [
                { key: "order.id", value: { stringValue: "ord_123" } },
                { key: "order.total", value: { doubleValue: 49.95 } },
                { key: "order.items", value: { intValue: 3 } },
                { key: "order.paid", value: { boolValue: true } },
                {
                  key: "order.tags",
                  value: {
                    arrayValue: {
                      values: [
                        { stringValue: "priority" },
                        { stringValue: "express" },
                      ],
                    },
                  },
                },
                {
                  key: "order.customer",
                  value: {
                    kvlistValue: {
                      values: [
                        { key: "id", value: { stringValue: "cust_42" } },
                        { key: "vip", value: { boolValue: false } },
                      ],
                    },
                  },
                },
                {
                  key: "binary.blob",
                  value: { bytesValue: "aGVsbG8=" },
                },
              ],
              droppedAttributesCount: 0,
              traceId: "5b8aa5a2d2c872e8321cf37308d69df2",
              spanId: "051581bf3cb55c13",
            },
            {
              timeUnixNano: "1705320001000000000",
              observedTimeUnixNano: "1705320001000000000",
              severityNumber: 17,
              severityText: "ERROR",
              body: { stringValue: "Payment provider returned 500" },
              attributes: [
                { key: "http.status_code", value: { intValue: 500 } },
              ],
              droppedAttributesCount: 0,
            },
            {
              timeUnixNano: NANO_FAR_FUTURE,
              observedTimeUnixNano: NANO_FAR_FUTURE,
              severityNumber: 21,
              severityText: "FATAL",
              body: { stringValue: "Process aborted" },
              attributes: [],
              droppedAttributesCount: 0,
            },
            {
              timeUnixNano: "1705320002000000000",
              observedTimeUnixNano: "1705320002000000000",
              severityNumber: 1,
              severityText: "TRACE",
              body: { stringValue: "Span begin" },
              attributes: [],
              droppedAttributesCount: 0,
            },
            {
              timeUnixNano: "1705320003000000000",
              observedTimeUnixNano: "1705320003000000000",
              severityNumber: 5,
              severityText: "DEBUG",
              body: { stringValue: "Cache miss" },
              attributes: [],
              droppedAttributesCount: 0,
            },
            {
              timeUnixNano: "1705320004000000000",
              observedTimeUnixNano: "1705320004000000000",
              severityNumber: 13,
              severityText: "WARN",
              body: { stringValue: "Slow query" },
              attributes: [],
              droppedAttributesCount: 0,
            },
            {
              timeUnixNano: "1705320005000000000",
              observedTimeUnixNano: "1705320005000000000",
              severityNumber: 0,
              body: undefined,
              attributes: [],
              droppedAttributesCount: 0,
            },
          ],
        },
      ],
    },
    {
      resource: {
        attributes: [],
        droppedAttributesCount: 0,
      },
      scopeLogs: [
        {
          logRecords: [
            {
              timeUnixNano: "1705320010000000000",
              observedTimeUnixNano: "1705320010000000000",
              severityNumber: 9,
              severityText: "INFO",
              body: { stringValue: "Anonymous service started" },
              attributes: [],
              droppedAttributesCount: 0,
            },
          ],
        },
      ],
    },
  ],
};
