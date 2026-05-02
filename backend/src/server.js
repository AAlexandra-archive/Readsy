import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import path from "path";
import { config } from "dotenv";
import cron from "node-cron";
import { connectDB, disconnectDB, prisma } from "./config/db.js";

// Import routes
import authRoutes from "./routes/authRoutes.js";
import readListRoutes from "./routes/readListRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import postsRoutes from "./routes/postsRoutes.js";
import storiesRoutes from "./routes/storiesRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import commentsRoutes from "./routes/commentsRoutes.js";

config();

const startServer = async () => {
  try {
    await connectDB();

    const app = express();

    app.use(cors({
      origin: "http://localhost:5173",
      credentials: true,
    }));

    app.use(cookieParser());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // API Routes
    app.use("/api/auth", authRoutes);
    app.use("/api/readList", readListRoutes);
    app.use("/api/users", userRoutes);
    app.use("/api/posts", postsRoutes);
    app.use("/api/stories", storiesRoutes);
    app.use("/api/books", bookRoutes);
    app.use("/api/comments", commentsRoutes);


    app.use(
      "/api/uploads",
      express.static(path.join(process.cwd(), "public/uploads"))
    );

    cron.schedule('0 * * * *', async () => {
      try {
        const TWENTY_FOUR_HOURS_AGO = new Date(
          Date.now() - 24 * 60 * 60 * 1000
        );

        const deleted = await prisma.story.deleteMany({
          where: {
            createdAt: {
              lt: TWENTY_FOUR_HOURS_AGO,
            },
          },
        });

        console.log(`Deleted ${deleted.count} old stories`);
      } catch (err) {
        console.error('Story cleanup error:', err);
      }
    });

    const server = app.listen(5001, () => {
      console.log("Server is running at port 5001");
    });

    // Handle unhandled promise rejections
    process.on("unhandledRejection", (err) => {
      console.error("Unhandled rejection:", err);
      server.close(async () => {
        await disconnectDB();
        process.exit(1);
      });
    });

    // Handle uncaught exceptions
    process.on("uncaughtException", async (err) => {
      console.error("Uncaught exception:", err);
      await disconnectDB();
      process.exit(1);
    });

    // Graceful shutdown
    process.on("SIGTERM", async () => {
      console.error("SIGTERM received, shutting down");
      server.close(async () => {
        await disconnectDB();
        process.exit(1);
      });
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

startServer();
