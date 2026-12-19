import express from "express";
import fs from "fs";
import path from "path";
import { errorHandler, notFound } from "./middleware/errorHandler";
import contactRoutes from "./routes/contactRoutes";

const app = express();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/contacts", contactRoutes);

// In production the built React app (client/dist) is served by this same server,
// so the page and the API share one URL and no CORS setup is needed.
const clientDist = path.join(__dirname, "../client/dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Any other non-API page request gets the React app
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;