// Shapes of API requests and responses shared by client and server.

/** Every error response from the API has this body. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface HealthResponse {
  status: 'ok';
  uptimeSeconds: number;
  db: 'connected' | 'disconnected';
}
