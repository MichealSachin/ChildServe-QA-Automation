export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'STEP';

/**
 * Lightweight structured logger for framework diagnostics without noisy console clutter.
 */
export class FrameworkLogger {
  private readonly scope: string;

  constructor(scope = 'ChildServe-QA') {
    this.scope = scope;
  }

  public step(message: string): void {
    this.emit('STEP', message);
  }

  public info(message: string): void {
    this.emit('INFO', message);
  }

  public warn(message: string): void {
    this.emit('WARN', message);
  }

  public error(message: string): void {
    this.emit('ERROR', message);
  }

  private emit(level: LogLevel, message: string): void {
    const timestamp = new Date().toISOString();
    const line = `[${timestamp}] [${level}] [${this.scope}] ${message}`;
    if (level === 'ERROR') {
      console.error(line);
    } else if (level === 'WARN') {
      console.warn(line);
    } else {
      console.log(line);
    }
  }
}
