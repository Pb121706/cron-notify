import mongoose from "mongoose";

type MongooseCache = {
  promise: Promise<typeof mongoose> | null;
};

// 開發模式熱重載時會重新執行模組，把連線快取在 global 上避免重複建立連線
const globalForMongoose = globalThis as unknown as { mongoose?: MongooseCache };
const cached: MongooseCache = (globalForMongoose.mongoose ??= { promise: null });

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("缺少環境變數 MONGODB_URI，請在 .env.local 中設定");
  }

  cached.promise ??= mongoose.connect(uri, { bufferCommands: false });

  try {
    return await cached.promise;
  } catch (err) {
    // 連線失敗時清掉快取，下次請求才能重試
    cached.promise = null;
    throw err;
  }
}
