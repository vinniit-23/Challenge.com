import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import startDeadlineJobs from "./jobs/deadline.jobs.js";

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
    methods: "GET POST PATCH PUT DELETE HEAD OPTIONS",
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(cookieParser());

startDeadlineJobs();

import authRouter from "./routes/auth.routes.js";
import challengeRouter from "./routes/challenge.routes.js";
import milestoneRouter from "./routes/milestone.routes.js";
import questRouter from "./routes/quest.routes.js";
app.use("/v1/api/auth", authRouter);
app.use("/v1/api/challenge", challengeRouter);
app.use("/v1/api/milestone", milestoneRouter);
app.use("/v1/api/quest", questRouter);

export default app;
