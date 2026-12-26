import { Router } from "express";
import { getPresignedUrl } from "../controllers/upload.controllers.js";
const router = Router();

router.post("/presigned-url", getPresignedUrl);

export default router;