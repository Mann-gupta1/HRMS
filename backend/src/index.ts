import express from "express";
import cors from "cors";
import { employeeRoutes } from "./routes/employees";
import { attendanceRoutes } from "./routes/attendance";
import { errorHandler } from "./middleware/errorHandler";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: true }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", message: "HRMS Lite API" });
});

app.use("/api/employees", employeeRoutes);
app.use("/api/attendance", attendanceRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`HRMS Lite API running on http://localhost:${PORT}`);
});
