import { connection } from "next/server";
import { isAuthorizedCron } from "@/lib/cron-auth";
import { connectDB } from "@/lib/mongodb";
import { TimeLog } from "@/models/TimeLog";

// 由 cron-job.org 定時呼叫，每次都會存一筆目前時間到資料庫
export async function GET(request: Request) {
  // 等到真的有請求才執行，避免 build 預先渲染時寫入資料
  await connection();

  if (!isAuthorizedCron(request)) {
    return Response.json({ success: false, error: "未授權" }, { status: 401 });
  }

  try {
    await connectDB();
    const log = await TimeLog.create({ time: new Date() });
    return Response.json(
      { success: true, data: { id: log.id, time: log.time } },
      { status: 201 },
    );
  } catch (err) {
    console.error("儲存時間失敗：", err);
    return Response.json(
      { success: false, error: "儲存時間失敗" },
      { status: 500 },
    );
  }
}
