import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { uploadPdf } from "../middleware/upload.js";
import {
  listDocuments,
  uploadDocument,
  getDocumentSignedUrl,
  deleteDocument,
} from "../controllers/documentController.js";

const router = Router();

router.use(requireAuth);

router.get("/", listDocuments);
router.post("/upload", uploadPdf.single("file"), uploadDocument);
router.get("/:id/url", getDocumentSignedUrl);
router.delete("/:id", deleteDocument);

export default router;