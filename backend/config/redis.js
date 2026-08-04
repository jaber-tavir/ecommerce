// // redis.js
// import { createClient } from "redis";

// const redisClient = createClient({
//   url: "redis://127.0.0.1:6379" // default local Redis
// });

// // Handle errors
// redisClient.on("error", (err) => {
//   console.error("Redis Error:", err);
// });

// // Connect
// await redisClient.connect();

// export default redisClient;

// config/redis.js
import { createClient } from "redis";

const redisClient = createClient({
  url: "redis://127.0.0.1:6379",
});

redisClient.on("error", (err) => {
  console.error("Redis Error:", err);
});

export async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log("✅ Redis Connected");
  }
}

export default redisClient;