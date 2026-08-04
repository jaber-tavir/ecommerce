import redisClient from "./config/redis.js";

async function testRedis() {
  await redisClient.set("test-key", "Hello Redis!");
  const value = await redisClient.get("test-key");
  console.log("Value from Redis:", value);
}

testRedis();