export interface PeerError extends Error {
  type:
    | 'browser-incompatible'
    | 'disconnected'
    | 'invalid-id'
    | 'invalid-key'
    | 'network'
    | 'peer-unavailable'
    | 'ssl-unavailable'
    | 'server-error'
    | 'socket-error'
    | 'socket-closed'
    | 'unavailable-id'
    | 'webrtc'
    | string;
}

export interface DataConnection {
  readonly peer: string;
  readonly open: boolean;
  readonly label: string;
  readonly metadata: any;
  send(data: any, chunked?: boolean): void | Promise<void>;
  close(): void;
  on(event: 'open', cb: () => void): this;
  on(event: 'data', cb: (data: any) => void): this;
  on(event: 'close', cb: () => void): this;
  on(event: 'error', cb: (err: PeerError) => void): this;
  on(event: string, cb: (...args: any[]) => void): this;
  off?(event: string, cb?: (...args: any[]) => void): this;
}

export interface PeerOptions {
  host?: string;
  port?: number;
  path?: string;
  secure?: boolean;
  key?: string;
  debug?: number;
  config?: RTCConfiguration;
}

export interface PeerInstance {
  readonly id: string;
  readonly open: boolean;
  readonly disconnected: boolean;
  readonly destroyed: boolean;
  connect(id: string, options?: { label?: string; metadata?: any; reliable?: boolean; serialization?: string }): DataConnection;
  disconnect(): void;
  reconnect(): void;
  destroy(): void;
  on(event: 'open', cb: (id: string) => void): this;
  on(event: 'connection', cb: (conn: DataConnection) => void): this;
  on(event: 'close', cb: () => void): this;
  on(event: 'disconnected', cb: () => void): this;
  on(event: 'error', cb: (err: PeerError) => void): this;
  on(event: string, cb: (...args: any[]) => void): this;
}

export interface PeerConstructor {
  new (id?: string | PeerOptions, options?: PeerOptions): PeerInstance;
}

declare global {
  interface Window {
    Peer?: PeerConstructor;
  }
}
