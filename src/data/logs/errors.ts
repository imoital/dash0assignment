export abstract class RepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class NetworkError extends RepositoryError {
  constructor(message = "Network request failed") {
    super(message);
  }
}

export class HttpError extends RepositoryError {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
  ) {
    super(`HTTP ${status} ${statusText || "Unknown"}`);
  }
}
