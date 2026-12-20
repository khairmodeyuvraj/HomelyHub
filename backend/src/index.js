import "./config/env.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./utils/db.js";
import { router } from "./routes/userRoutes.js";
import { propertyRouter } from "./routes/propertyRouter.js";
import { bookingRouter } from "./routes/bookingRouter.js";
import { aiRouter } from "./routes/aiRouter.js";

const app = express();

const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// express.json
app.use(express.json({ limit: "100mb" }));

// urlencoded
app.use(express.urlencoded({ limit: "100mb", extended: true }));

// cookie parser
app.use(cookieParser());

const port = process.env.PORT || 8080;

// health/test route
app.get("/", (req, res) => {
  res.send("Homelyhub server is running");
});

app.use("/api/v1/rent/user", router);
app.use("/api/v1/rent/listing", propertyRouter);
app.use("/api/v1/rent/user/booking", bookingRouter);
app.use("/api/v1/rent/ai", aiRouter);

console.log("Startup env check:", {
  groqKeyConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
  groqModel: process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-120b",
});

connectDB();

app.listen(port, () => {
  console.log(`App is running on port ${port}`);
});
