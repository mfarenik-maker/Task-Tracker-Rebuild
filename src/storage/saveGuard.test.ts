import { describe, it, expect, beforeEach } from 'vitest';
import { SaveGuard } from './saveGuard';

describe('SaveGuard - Hard Rule Enforcement', () => {
  let guard: SaveGuard;

  beforeEach(() => {
    guard = new SaveGuard();
  });

  it('strictly disables saving by default on application startup', () => {
    expect(guard.isSaveEnabled()).toBe(false);
    expect(guard.getLastModified()).toBeNull();
    expect(() => guard.assertCanSave()).toThrow(/SECURITY VIOLATION: Saving is strictly disabled/);
  });

  it('keeps saving disabled if load encounters an error or 404', () => {
    // Simulated failed load does not call onSuccessfulLoad
    expect(guard.isSaveEnabled()).toBe(false);
    expect(() => guard.assertCanSave()).toThrow();
  });

  it('enables saving only after onSuccessfulLoad with a valid lastModified', () => {
    const timestamp = Date.now();
    guard.onSuccessfulLoad(timestamp);
    expect(guard.isSaveEnabled()).toBe(true);
    expect(guard.getLastModified()).toBe(timestamp);
    expect(guard.getInitializedReason()).toBe('load');
    expect(() => guard.assertCanSave()).not.toThrow();
  });

  it('enables saving after onExplicitInitialization with a timestamp', () => {
    const timestamp = Date.now();
    guard.onExplicitInitialization(timestamp);
    expect(guard.isSaveEnabled()).toBe(true);
    expect(guard.getLastModified()).toBe(timestamp);
    expect(guard.getInitializedReason()).toBe('initialization');
    expect(() => guard.assertCanSave()).not.toThrow();
  });

  it('updates lastModified after successful save without disabling saving', () => {
    const t1 = 1700000000000;
    const t2 = 1700000005000;
    guard.onSuccessfulLoad(t1);
    guard.updateLastModified(t2);
    expect(guard.isSaveEnabled()).toBe(true);
    expect(guard.getLastModified()).toBe(t2);
  });

  it('disables saving immediately upon reset', () => {
    guard.onSuccessfulLoad(Date.now());
    expect(guard.isSaveEnabled()).toBe(true);
    guard.reset();
    expect(guard.isSaveEnabled()).toBe(false);
    expect(guard.getLastModified()).toBeNull();
    expect(() => guard.assertCanSave()).toThrow();
  });
});
