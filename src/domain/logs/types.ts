export type Severity =
  | "UNSPECIFIED"
  | "TRACE"
  | "DEBUG"
  | "INFO"
  | "WARN"
  | "ERROR"
  | "FATAL";

export interface LogEntryResource {
  readonly serviceName: string;
  readonly serviceNamespace?: string;
  readonly serviceVersion?: string;
  readonly attributes: Readonly<Record<string, unknown>>;
}

export interface LogEntryScope {
  readonly name?: string;
  readonly version?: string;
  readonly attributes: Readonly<Record<string, unknown>>;
}

export interface LogEntry {
  readonly id: string;
  readonly timestamp: Date;
  readonly severityNumber: number;
  readonly severityText: Severity;
  readonly body: string;
  readonly attributes: Readonly<Record<string, unknown>>;
  readonly scope: LogEntryScope;
  readonly resource: LogEntryResource;
}

export interface LogGroup {
  readonly key: string;
  readonly resource: LogEntryResource;
  readonly entries: readonly LogEntry[];
}

export interface ServiceTally {
  readonly name: string;
  readonly count: number;
}

export interface HistogramBucket {
  readonly start: Date;
  readonly end: Date;
  readonly total: number;
  readonly bySeverity: Readonly<Record<Severity, number>>;
  readonly topServicesBySeverity: Readonly<
    Record<Severity, readonly ServiceTally[]>
  >;
  readonly contributorsBySeverity: Readonly<Record<Severity, number>>;
}
