import "server-only";
import { mkdir, readFile, writeFile, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { seedDatabase } from "@/mocks/admin-seed";
import type { Database } from "@/types/admin";
import { expireReservations } from "./reservation-expiry";

const root =
  process.env.MANSOORTECH_DATA_DIR || path.join(process.cwd(), ".data");
const file = path.join(root, "admin-demo.json");
const lock = path.join(root, "admin-demo.lock");
// A filesystem lock coordinates development workers as well as one Node process.
async function acquire() {
  await mkdir(root, { recursive: true });
  const deadline = Date.now() + 15000;
  while (true) {
    try {
      await mkdir(lock);
      return;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
      const info = await stat(lock).catch(() => null);
      if (info && Date.now() - info.mtimeMs > 60000)
        await rm(lock, { recursive: true, force: true });
      if (Date.now() > deadline)
        throw new Error("ذخیره‌سازی مشغول است؛ دوباره تلاش کنید.");
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  }
}
async function load(): Promise<Database> {
  try {
    const db = JSON.parse(await readFile(file, "utf8")) as Database;
    if (db.version !== 1) throw new Error("نسخه داده ناسازگار است.");
    return db;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return seedDatabase();
    throw e;
  }
}
async function persist(db: Database) {
  const temp = path.join(root, `admin-${randomUUID()}.tmp`);
  try {
    await writeFile(temp, JSON.stringify(db, null, 2), "utf8");
    await rename(temp, file);
  } finally {
    await rm(temp, { force: true });
  }
}
export async function readDatabase(): Promise<Database> {
  await acquire();
  try {
    const db = await load();
    expireReservations(db);
    await persist(db);
    return db;
  } finally {
    await rm(lock, { recursive: true, force: true });
  }
}
export async function transact<T>(fn: (db: Database) => T): Promise<T> {
  await acquire();
  try {
    const db = await load();
    expireReservations(db);
    const result = fn(db);
    db.revision++;
    await persist(db);
    return result;
  } finally {
    await rm(lock, { recursive: true, force: true });
  }
}
export async function resetDatabase() {
  await acquire();
  try {
    await persist(seedDatabase());
  } finally {
    await rm(lock, { recursive: true, force: true });
  }
}
