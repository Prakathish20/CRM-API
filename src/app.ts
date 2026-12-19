import express from "express";
import { errorHandler, notFound } from "./middleware/errorHandler";
import contactRoutes from "./routes/contactRoutes";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/contacts", contactRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
