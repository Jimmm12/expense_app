import Redis from "ioredis";
import jwt from "jsonwebtoken";

const redis = new Redis(process.env.REDIS_URL || "redis://127.0.0.1:6379");

export const redisClient = redis;


export async function createRefreshToken(userId: number) {
  const token = jwt.sign({ userId }, process.env.REFRESH_TOKEN_SECRET!, {
    expiresIn: "7d",
  });

  await redis.set(`refresh_token:${token}`, userId.toString(), "EX", 7 * 24 * 60 * 60); 
  return token;
}

export async function deleteRefreshToken(token: string) {
  await redis.del(`refresh_token:${token}`);
}

export async function validateRefreshToken(token: string) {
  const userId = await redis.get(`refresh_token:${token}`);
  if (!userId) return null;

  try {
    const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET!);
    return payload;
  } catch {
    await redis.del(`refresh_token:${token}`);
    return null;
  }
}

export async function revokeRefreshToken(token: string) {
  await redis.del(`refresh_token:${token}`);
}
