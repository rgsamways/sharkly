import { inflateRawSync } from "node:zlib";

/**
 * A small zip reader for the open-data downloads (a few hundred kilobytes, plain or deflated
 * entries). It reads entries into memory and never touches the file system, so a hostile zip with
 * paths like "../../x" can only produce an entry with that name, which callers ignore. It refuses
 * encrypted files, zip64, too many entries, and anything that expands past a size limit.
 */

export interface ZipEntry {
  /** The name exactly as stored, which may include folders. */
  name: string;
  data: Buffer;
}

export interface ZipLimits {
  maxEntries: number;
  maxEntryBytes: number;
  maxTotalBytes: number;
}

const DEFAULT_LIMITS: ZipLimits = {
  maxEntries: 500,
  maxEntryBytes: 20 * 1024 * 1024,
  maxTotalBytes: 100 * 1024 * 1024,
};

const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;

export function readZip(buf: Buffer, limits: Partial<ZipLimits> = {}): ZipEntry[] {
  const { maxEntries, maxEntryBytes, maxTotalBytes } = { ...DEFAULT_LIMITS, ...limits };

  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    if (buf.readUInt32LE(i) === EOCD) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("Not a zip file (no end-of-archive record)");

  const count = buf.readUInt16LE(eocd + 10);
  const centralOffset = buf.readUInt32LE(eocd + 16);
  if (count === 0xffff || centralOffset === 0xffffffff)
    throw new Error("Zip64 files are not supported");
  if (count > maxEntries) throw new Error(`Zip has too many entries (${count})`);

  const entries: ZipEntry[] = [];
  let total = 0;
  let pos = centralOffset;
  for (let n = 0; n < count; n++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== CENTRAL)
      throw new Error("Zip is damaged (bad directory entry)");
    const flags = buf.readUInt16LE(pos + 8);
    const method = buf.readUInt16LE(pos + 10);
    const compressedSize = buf.readUInt32LE(pos + 20);
    const size = buf.readUInt32LE(pos + 24);
    const nameLength = buf.readUInt16LE(pos + 28);
    const extraLength = buf.readUInt16LE(pos + 30);
    const commentLength = buf.readUInt16LE(pos + 32);
    const localOffset = buf.readUInt32LE(pos + 42);
    const name = buf.toString("utf8", pos + 46, pos + 46 + nameLength);
    pos += 46 + nameLength + extraLength + commentLength;

    if (name.endsWith("/")) continue; // a folder
    if (flags & 1) throw new Error(`Zip entry "${name}" is encrypted`);
    if (size > maxEntryBytes) throw new Error(`Zip entry "${name}" is too large`);
    total += size;
    if (total > maxTotalBytes) throw new Error("Zip expands to too much data");

    if (localOffset + 30 > buf.length || buf.readUInt32LE(localOffset) !== LOCAL)
      throw new Error(`Zip is damaged (bad header for "${name}")`);
    const start =
      localOffset + 30 + buf.readUInt16LE(localOffset + 26) + buf.readUInt16LE(localOffset + 28);
    const raw = buf.subarray(start, start + compressedSize);
    let data: Buffer;
    if (method === 0) data = Buffer.from(raw);
    else if (method === 8) data = inflateRawSync(raw, { maxOutputLength: maxEntryBytes });
    else throw new Error(`Zip entry "${name}" uses an unsupported compression method (${method})`);
    if (data.length !== size) throw new Error(`Zip entry "${name}" has the wrong size`);
    entries.push({ name, data });
  }
  return entries;
}
