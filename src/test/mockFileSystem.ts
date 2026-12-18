/**
 * Minimal in-memory stand-in for the browser's File System Access API,
 * used by unit tests to exercise LocalFolderProvider without a real folder.
 * Contains no real data.
 */
let clock = 1_700_000_000_000;
const tick = () => (clock += 1000);

class MockFile {
  constructor(
    public name: string,
    private content: string,
    public lastModified: number
  ) {}
  get size() {
    return this.content.length;
  }
  async text() {
    return this.content;
  }
}

export class MockFileHandle {
  kind = 'file' as const;
  content = '';
  lastModified = tick();
  constructor(public name: string) {}
  async getFile() {
    return new MockFile(this.name, this.content, this.lastModified);
  }
  async createWritable() {
    let buffer = '';
    return {
      write: async (data: string) => {
        buffer += data;
      },
      close: async () => {
        this.content = buffer;
        this.lastModified = tick();
      },
    };
  }
}

export class MockDirectoryHandle {
  kind = 'directory' as const;
  files = new Map<string, MockFileHandle>();
  dirs = new Map<string, MockDirectoryHandle>();
  constructor(public name: string) {}

  async queryPermission() {
    return 'granted';
  }
  async requestPermission() {
    return 'granted';
  }
  async getFileHandle(name: string, opts?: { create?: boolean }) {
    let h = this.files.get(name);
    if (!h) {
      if (!opts?.create) {
        const err = new Error(`${name} not found`);
        err.name = 'NotFoundError';
        throw err;
      }
      h = new MockFileHandle(name);
      this.files.set(name, h);
    }
    return h;
  }
  async getDirectoryHandle(name: string, opts?: { create?: boolean }) {
    let d = this.dirs.get(name);
    if (!d) {
      if (!opts?.create) {
        const err = new Error(`${name} not found`);
        err.name = 'NotFoundError';
        throw err;
      }
      d = new MockDirectoryHandle(name);
      this.dirs.set(name, d);
    }
    return d;
  }
  async removeEntry(name: string) {
    this.files.delete(name);
    this.dirs.delete(name);
  }
  async *entries(): AsyncGenerator<[string, MockFileHandle | MockDirectoryHandle]> {
    for (const [n, h] of this.files) yield [n, h];
    for (const [n, h] of this.dirs) yield [n, h];
  }
}
