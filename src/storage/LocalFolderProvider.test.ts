import { describe, it, expect, beforeEach } from 'vitest';
import { LocalFolderProvider, DATA_FILE_NAME, BACKUPS_DIR_NAME } from './LocalFolderProvider';
import { AppDataPayload } from './StorageTypes';
import { CURRENT_SCHEMA_VERSION } from './schemaValidator';
import { MockDirectoryHandle } from '../test/mockFileSystem';

function payload(label: string): AppDataPayload {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    customers: [],
    teamMembers: [],
    internalDirectory: [{ id: 'int-1', name: label, role: 'Test', email: 'test@example.invalid', phone: '' } as any],
    programTemplates: [],
    programElements: [],
    projects: [],
    tasks: [],
    meetings: [],
    meetingTemplates: [],
    personalGoals: [],
    improvementInitiatives: [],
  };
}

async function setup(initialLabel = 'ORIGINAL') {
  const dir = new MockDirectoryHandle('test-folder');
  const provider = new LocalFolderProvider();
  (provider as any).dirHandle = dir;
  (provider as any).folderName = dir.name;
  const fh = await dir.getFileHandle(DATA_FILE_NAME, { create: true });
  const w = await fh.createWritable();
  await w.write(JSON.stringify(payload(initialLabel), null, 2));
  await w.close();
  (provider as any).saveGuard.onSuccessfulLoad(fh.lastModified);
  return { dir, provider, fh };
}

async function backupTexts(dir: MockDirectoryHandle): Promise<string[]> {
  const b = dir.dirs.get(BACKUPS_DIR_NAME);
  if (!b) return [];
  return Promise.all([...b.files.values()].map(async f => (await f.getFile()).text()));
}

describe('LocalFolderProvider backups (bug fixes 2 and 3)', () => {
  let ctx: Awaited<ReturnType<typeof setup>>;
  beforeEach(async () => {
    ctx = await setup();
  });

  it('backs up the PREVIOUS file contents, not the new data being saved', async () => {
    const res = await ctx.provider.save(payload('NEW VERSION'));
    expect(res.status).toBe('success');

    const backups = await backupTexts(ctx.dir);
    expect(backups).toHaveLength(1);
    expect(backups[0]).toContain('ORIGINAL');
    expect(backups[0]).not.toContain('NEW VERSION');

    const main = await (await ctx.fh.getFile()).text();
    expect(main).toContain('NEW VERSION');
  });

  it('writes backups encrypted when the passphrase lock is on', async () => {
    const res = await ctx.provider.save(payload('NEW VERSION'), false, 'correct horse battery');
    expect(res.status).toBe('success');

    const [backup] = await backupTexts(ctx.dir);
    expect(backup).not.toContain('ORIGINAL');
    expect(JSON.parse(backup).algorithm).toBe('AES-GCM-256');

    const main = JSON.parse(await (await ctx.fh.getFile()).text());
    expect(main.algorithm).toBe('AES-GCM-256');
  });

  it('restores an encrypted backup with the right passphrase and refuses without it', async () => {
    await ctx.provider.save(payload('NEW VERSION'), false, 'correct horse battery');
    const name = [...ctx.dir.dirs.get(BACKUPS_DIR_NAME)!.files.keys()][0];

    const noPass = await ctx.provider.restoreBackup(name, null);
    expect(noPass.status).toBe('error');

    const wrong = await ctx.provider.restoreBackup(name, 'wrong passphrase');
    expect(wrong.status).toBe('error');

    const ok = await ctx.provider.restoreBackup(name, 'correct horse battery');
    expect(ok.status).toBe('success');
    if (ok.status === 'success') {
      expect(ok.data.internalDirectory[0].name).toBe('ORIGINAL');
    }
  });

  it('keeps at most one backup per hour', async () => {
    await ctx.provider.save(payload('V2'));
    await ctx.provider.save(payload('V3'));
    await ctx.provider.save(payload('V4'));
    expect(await backupTexts(ctx.dir)).toHaveLength(1);
  });

  it('keeps the data file format unchanged (plain JSON with the same sections)', async () => {
    await ctx.provider.save(payload('FORMAT CHECK'));
    const main = JSON.parse(await (await ctx.fh.getFile()).text());
    expect(main.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
    expect(Object.keys(main)).toEqual(
      expect.arrayContaining([
        'customers', 'teamMembers', 'internalDirectory', 'programTemplates', 'programElements',
        'projects', 'tasks', 'meetings', 'meetingTemplates', 'personalGoals', 'improvementInitiatives', 'exportedAt',
      ])
    );
  });

  it('still detects a file changed on disk by someone else (conflict)', async () => {
    const w = await ctx.fh.createWritable();
    await w.write(JSON.stringify(payload('CHANGED ELSEWHERE')));
    await w.close();
    const res = await ctx.provider.save(payload('MINE'));
    expect(res.status).toBe('conflict');
  });
});
