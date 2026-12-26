import { asset } from './site.ts';

type Message = { type: 'ready' | 'failed' | 'done'; id?: number; error?: string | null };

/**
 * Talks to a background worker. If a job takes too long the worker is stopped
 * and a new one starts next time, so learner code can never freeze the page.
 */
export class Job<Reply extends Message> {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private count = 0;
  private waiting = new Map<number, { yes: (r: Reply) => void; no: (e: Error) => void }>();
  private file: string;
  private isModule: boolean;

  constructor(file: string, isModule: boolean) {
    this.file = file;
    this.isModule = isModule;
  }

  start(): Promise<void> {
    return (this.ready ??= new Promise((yes, no) => {
      const worker = new Worker(asset(`/workers/${this.file}`), this.isModule ? { type: 'module' } : undefined);
      this.worker = worker;
      const failed = () => { this.stop(); no(new Error('It could not be loaded. Check your connection and try again.')); };
      worker.onerror = failed;
      worker.onmessage = ({ data }: MessageEvent<Reply>) => {
        if (data.type === 'ready') yes();
        else if (data.type === 'failed') failed();
        else { this.waiting.get(data.id!)?.yes(data); this.waiting.delete(data.id!); }
      };
    }));
  }

  async ask(job: object, limit: number): Promise<Reply> {
    await this.start();
    const id = ++this.count;
    return new Promise<Reply>((yes, no) => {
      const timer = setTimeout(() => { no(new Error(`Stopped after ${limit / 1000} seconds. Look for a loop that never ends.`)); this.stop(); }, limit);
      this.waiting.set(id, { yes: (r) => { clearTimeout(timer); yes(r); }, no: (e) => { clearTimeout(timer); no(e); } });
      this.worker!.postMessage({ ...job, id });
    });
  }

  stop(): void {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    for (const w of this.waiting.values()) w.no(new Error('Stopped.'));
    this.waiting.clear();
  }
}
