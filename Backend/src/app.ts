import express, { Application, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import "express-async-errors";
import env from "./config/env";
import errorHandler from "./middleware/errorHandler";
import routes from "./routes";

const app: Application = express();

app.use(helmet());

app.use(
  cors({
    origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN,
    credentials: true,
  }),
);

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(cookieParser());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", routes);

app.get("/", (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Employee Management System API",
    version: "1.0.0",
    endpoints: {
      health: "/api/health",
      docs: "/api/docs (coming soon)",
    },
  });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
});

app.use(errorHandler);

export default app;
