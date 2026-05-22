import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import hpp from "hpp";
import authRoute from "./routes/auth.route.js";
import organizationRoute from "./routes/organization.route.js";
import resourceRoute from "./routes/resource.route.js";
import bookingRoute from "./routes/booking.route.js";
import availabilityRoute from "./routes/availability.route.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/errorMiddleware.js";
import {
  MAX_JSON_SIZE,
  URL_ENCODED,
  WEB_CACHE,
  REQUEST_LIMIT_NUMBER,
  REQUEST_LIMIT_TIME,
} from "./config/config.js";

export const app = express();

app.use(
  cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
);
app.use(express.json({ limit: MAX_JSON_SIZE }));
app.use(express.urlencoded({ extended: URL_ENCODED }));
app.use(hpp());
app.use(helmet());
app.use(cookieParser());
app.use(
  rateLimit({
    windowMs: REQUEST_LIMIT_TIME,
    max: REQUEST_LIMIT_NUMBER,
  }),
);

app.set("etag", WEB_CACHE);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Multi-tenant resource booking API",
    status: "connected",
  });
});

app.use("/api/auth", authRoute);
app.use("/api/organizations", organizationRoute);
app.use("/api/resources", resourceRoute);
app.use("/api/bookings", bookingRoute);
app.use("/api/availability", availabilityRoute);

app.use(notFoundHandler);
app.use(errorHandler);
