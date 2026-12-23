import { createHash, timingSafeEqual } from "node:crypto";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

// 檢查請求是否帶有正確的 Authorization: Bearer <CRON_SECRET>
export function isAuthorizedCron(request: Request) {
  // 只有 next dev 會是 development；部署上線（next build）後一律要驗證
  if (process.env.NODE_ENV === "development") return true;

  const secret = process.env.CRON_SECRET;
  if (!secret) {
    // 沒設定密鑰時一律拒絕，避免忘記設定就變成公開的 API
    console.error("缺少環境變數 CRON_SECRET，已拒絕請求");
    return false;
  }

  const header = request.headers.get("authorization") ?? "";
  // 先雜湊成相同長度，再用固定時間比對，避免從回應時間推測密鑰
  return timingSafeEqual(sha256(header), sha256(`Bearer ${secret}`));
}
