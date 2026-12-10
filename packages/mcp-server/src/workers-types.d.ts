// The few Workers types cloudflare.ts uses, so the package typechecks without @cloudflare/workers-types (whose globals
// clash with the DOM types the preview host needs). Install that package if you build more on Workers.
declare module 'cloudflare:workers' {
  export abstract class DurableObject<Env = unknown> {
    protected ctx: DurableObjectState;
    protected env: Env;
    constructor(ctx: DurableObjectState, env: Env);
  }
}

interface DurableObjectState {
  readonly storage: {
    get<T>(key: string): Promise<T | undefined>;
    put(key: string, value: unknown): Promise<void>;
    delete(key: string | string[]): Promise<boolean | number>;
    list<T>(): Promise<Map<string, T>>;
    getAlarm(): Promise<number | null>;
    setAlarm(at: number): Promise<void>;
  };
}

type Promisified<T> = { [K in keyof T]: T[K] extends (...a: infer A) => infer R ? (...a: A) => Promise<Awaited<R>> : never };

interface DurableObjectNamespace<T> {
  idFromName(name: string): unknown;
  get(id: unknown): Promisified<Pick<T, { [K in keyof T]: T[K] extends (...a: never[]) => unknown ? K : never }[keyof T]>>;
}
