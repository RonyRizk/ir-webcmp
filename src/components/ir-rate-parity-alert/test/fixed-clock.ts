/**
 * Freezes "now" for `new Date()` and `Date.now()` (moment reads both) while leaving timers alone, so spec pages still
 * settle. Jest 27's fake timers can't fake the date without also faking setTimeout. Returns the restore function.
 */
export function freezeToday(today: Date): () => void {
  const RealDate = Date;
  const now = today.getTime();
  class FrozenDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length === 0) {
        super(now);
      } else {
        super(...(args as [string]));
      }
    }

    static now() {
      return now;
    }
  }
  globalThis.Date = FrozenDate as DateConstructor;
  return () => {
    globalThis.Date = RealDate;
  };
}
