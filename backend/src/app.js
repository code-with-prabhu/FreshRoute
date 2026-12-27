import express from "express";
import cors from "cors";
import apiRoutes from "./routes/index.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials:true,
})
);

app.use(express.json());
app.get("/health",(req, res) => {
    res.status(200).json({ success: true, data: { status: 'ok' } });
})

app.use("/api", apiRoutes);

app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});

app.use((err, req, res) => {
    console.error(err);
    res.status(err.statusCode || 500).json({ success: false, message: "Internal Server Error" || err.message });
});
app.use(errorHandler);
export default app;