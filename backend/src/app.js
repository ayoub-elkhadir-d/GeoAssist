const cors = require("cors");
const express = require("express");
const authRoutes = require("./routes/auth.routes")
const sectorsroutes = require("./routes/sectors.routes")
const sitesroutes = require("./routes/sites.routes")
const interventionsRoutes = require("./routes/interventions.routes")
const techniciansRoutes = require("./routes/technicians.routes")
const statisticsRoutes = require("./routes/statistics.routes")
const notFoundMiddleware = require("./middlewares/not-found.middleware")
const errorMiddleware = require("./middlewares/error.middleware")
const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);
app.use(express.json());
app.use("/api/auth",authRoutes)
app.use("/api/sectors",sectorsroutes)
app.use("/api/secteurs",sectorsroutes)
app.use("/api/sites",sitesroutes)
app.use("/api/interventions", interventionsRoutes)
app.use("/api/techniciens", techniciansRoutes)
app.use("/api/statistics", statisticsRoutes)
app.use("/api/statistiques", statisticsRoutes)
app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", service: "geoassist-api" });
});

app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
