/**
 * Session Save Guard
 *
 * HARD RULE: Saving is strictly disabled until a successful load or explicit
 * initialization has completed in this session.
 *
 * Under no circumstances may data be written to the local folder
 * if the master file failed to load, was not found, or has not yet completed
 * explicit initialization by the user.
 */
export class SaveGuard {
  private _isSaveEnabled: boolean = false;
  private _sessionLastModified: number | null = null;
  private _initializedReason: 'load' | 'initialization' | null = null;

  constructor() {
    this._isSaveEnabled = false;
    this._sessionLastModified = null;
    this._initializedReason = null;
  }

  /**
   * Returns true only if saving is legally enabled for this session.
   */
  public isSaveEnabled(): boolean {
    return this._isSaveEnabled;
  }

  /**
   * Called strictly upon successful load of the master file from local folder.
   */
  public onSuccessfulLoad(lastModified: number): void {
    if (typeof lastModified !== 'number' || isNaN(lastModified)) {
      throw new Error('SaveGuard: Valid lastModified timestamp must be provided upon successful load.');
    }
    this._isSaveEnabled = true;
    this._sessionLastModified = lastModified;
    this._initializedReason = 'load';
  }

  /**
   * Called strictly upon explicit user workspace initialization ('Start empty', 'Load sample data', or import).
   */
  public onExplicitInitialization(lastModified: number): void {
    if (typeof lastModified !== 'number' || isNaN(lastModified)) {
      throw new Error('SaveGuard: Valid lastModified timestamp must be provided upon workspace initialization.');
    }
    this._isSaveEnabled = true;
    this._sessionLastModified = lastModified;
    this._initializedReason = 'initialization';
  }

  /**
   * Updates lastModified timestamp after successful save.
   */
  public updateLastModified(newLastModified: number): void {
    this._sessionLastModified = newLastModified;
  }

  /**
   * Current session lastModified timestamp.
   */
  public getLastModified(): number | null {
    return this._sessionLastModified;
  }

  public getInitializedReason(): 'load' | 'initialization' | null {
    return this._initializedReason;
  }

  /**
   * Asserts that saving is permitted. Throws an explicit Error if saving is disabled.
   */
  public assertCanSave(): void {
    if (!this._isSaveEnabled) {
      throw new Error(
        'SECURITY VIOLATION: Saving is strictly disabled until a successful load or explicit workspace initialization has completed in this session.'
      );
    }
  }

  /**
   * Reset session guard (e.g. on directory reset or error).
   */
  public reset(): void {
    this._isSaveEnabled = false;
    this._sessionLastModified = null;
    this._initializedReason = null;
  }
}
