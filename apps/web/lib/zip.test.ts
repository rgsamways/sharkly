import { deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { readZip } from "./zip";

interface Item {
  name: string;
  data: Buffer;
  method?: 0 | 8;
  flags?: number;
}

/** Builds a small zip in memory (checksums are left zero; the reader checks sizes instead). */
function makeZip(items: Item[]): Buffer {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const item of items) {
    const method = item.method ?? 0;
    const body = method === 8 ? deflateRawSync(item.data) : item.data;
    const name = Buffer.from(item.name);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(method, 8);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(item.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(item.flags ?? 0, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(item.data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, name, body);
    centrals.push(central, name);
    offset += local.length + name.length + body.length;
  }
  const centralBytes = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(items.length, 8);
  end.writeUInt16LE(items.length, 10);
  end.writeUInt32LE(centralBytes.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, centralBytes, end]);
}

describe("readZip", () => {
  it("reads plain and deflated entries, and skips folders", () => {
    const zip = makeZip([
      { name: "Maps/", data: Buffer.alloc(0) },
      { name: "Maps/a.csv", data: Buffer.from("one,two\n1,2\n") },
      { name: "Maps/b.csv", data: Buffer.from("x".repeat(5000)), method: 8 },
    ]);
    const entries = readZip(zip);
    expect(entries.map((e) => e.name)).toEqual(["Maps/a.csv", "Maps/b.csv"]);
    expect(entries[0].data.toString()).toBe("one,two\n1,2\n");
    expect(entries[1].data.length).toBe(5000);
  });

  it("only returns names and data, so a path like ../../x cannot write anywhere", () => {
    const entries = readZip(makeZip([{ name: "../../evil.csv", data: Buffer.from("a") }]));
    expect(entries).toEqual([{ name: "../../evil.csv", data: Buffer.from("a") }]);
  });

  it("refuses things that are not zips, encrypted entries, and oversized entries", () => {
    expect(() => readZip(Buffer.from("not a zip at all, just text"))).toThrow(/Not a zip/);
    expect(() => readZip(makeZip([{ name: "a.csv", data: Buffer.from("a"), flags: 1 }]))).toThrow(
      /encrypted/,
    );
    const big = makeZip([{ name: "a.csv", data: Buffer.alloc(2000), method: 8 }]);
    expect(() => readZip(big, { maxEntryBytes: 1000 })).toThrow(/too large/);
    expect(() => readZip(big, { maxEntries: 0 })).toThrow(/too many/);
  });
});
