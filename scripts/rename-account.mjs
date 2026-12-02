// Đổi username của một tài khoản tự đăng ký DC42 (lưu ở KV, không nằm trong data).
//
//   node scripts/rename-account.mjs hoang thhoang           # xem trước, chưa ghi gì
//   node scripts/rename-account.mjs hoang thhoang --apply   # đổi thật
//
// Chỉ đổi tên đăng nhập: memberId (`m`) và tên hiển thị giữ nguyên, nên điểm danh, đội,
// bàn thắng… ghi theo memberId vẫn của người đó. Mật khẩu riêng chuyển theo, người đó
// đăng nhập bằng username mới với đúng mật khẩu cũ. Cookie phiên cũ mang username cũ nên
// bị đăng xuất một lần.
//
// Tài khoản khai sẵn trong data/dc42.json thì sửa thẳng `accounts` trong file đó, không
// qua script này.
//
// Cần env KV (UPSTASH_REDIS_REST_URL/TOKEN hoặc KV_REST_API_URL/TOKEN), lấy từ .env.local
// hoặc `vercel env pull`.

import { Redis } from "@upstash/redis";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { loadEnvLocal } from "./kv.mjs";

const SIGNUP_KEY = "dc42:accounts"; // khớp lib/auth.js
const PASSWORD_KEY = "dc42:passwords";
const USERNAME = /^[a-z0-9_-]{3,20}$/; // cùng luật lúc đăng ký

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const parse = (v) => {
  if (!v) return null;
  if (typeof v === "object") return v;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
};

const die = (msg) => {
  console.error(`✗ ${msg}`);
  process.exit(1);
};

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const [rawFrom, rawTo] = args.filter((a) => !a.startsWith("--"));
const from = String(rawFrom || "").trim().toLowerCase();
const to = String(rawTo || "").trim().toLowerCase();

if (!from || !to) die("Cách dùng: node scripts/rename-account.mjs <username-cũ> <username-mới> [--apply]");
if (from === to) die("Hai username giống nhau.");
if (!USERNAME.test(to)) die(`"${to}" không hợp lệ: 3–20 ký tự, chữ thường không dấu, số, _ hoặc -.`);

const hub = JSON.parse(readFileSync(join(ROOT, "data", "dc42.json"), "utf8"));
const fixed = hub.accounts || [];
if (fixed.some((a) => a.u === from)) die(`"${from}" là tài khoản khai sẵn — sửa "accounts" trong data/dc42.json.`);
if (fixed.some((a) => a.u === to)) die(`"${to}" đã là tài khoản khai sẵn trong data/dc42.json.`);

loadEnvLocal();
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
if (!url || !token) die("Chưa có env KV (UPSTASH_REDIS_REST_URL/TOKEN hoặc KV_REST_API_URL/TOKEN).");
const kv = new Redis({ url, token });

const account = parse(await kv.hget(SIGNUP_KEY, from));
if (!account) die(`Không có tài khoản tự đăng ký "${from}" trong KV.`);
if (await kv.hget(SIGNUP_KEY, to)) die(`"${to}" có người dùng rồi.`);
const password = await kv.hget(PASSWORD_KEY, from);

console.log(`Tài khoản: ${from} → ${to}`);
console.log(`  tên hiển thị: ${account.name} · memberId: ${account.m} (giữ nguyên)`);
console.log(`  mật khẩu riêng: ${password ? "có, chuyển sang username mới" : "chưa đặt"}`);
if (hub.passwordResets?.[from]) {
  console.log(`  ! data/dc42.json có passwordResets["${from}"] — đổi khoá đó thành "${to}" nếu còn cần.`);
}

if (!apply) {
  console.log("\nChưa ghi gì. Chạy lại với --apply để đổi thật.");
  process.exit(0);
}

// hsetnx: lỡ có người vừa đăng ký đúng username mới thì dừng, không ghi đè.
const created = await kv.hsetnx(SIGNUP_KEY, to, JSON.stringify({ ...account, u: to }));
if (!created) die(`"${to}" vừa có người đăng ký — không đổi gì.`);
if (password) {
  await kv.hset(PASSWORD_KEY, { [to]: typeof password === "string" ? password : JSON.stringify(password) });
  await kv.hdel(PASSWORD_KEY, from);
}
await kv.hdel(SIGNUP_KEY, from);

console.log(`\n✓ Đã đổi. ${account.name} đăng nhập bằng "${to}" với mật khẩu cũ.`);
