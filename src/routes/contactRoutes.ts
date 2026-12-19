import { Router } from "express";
import {
  createContact,
  deleteContact,
  getContactById,
  getContacts,
  updateContact,
} from "../controllers/contactController";
import { asyncHandler } from "../middleware/errorHandler";

const router = Router();

router.post("/", asyncHandler(createContact));
router.get("/", asyncHandler(getContacts));
router.get("/:id", asyncHandler(getContactById));
router.put("/:id", asyncHandler(updateContact));
router.delete("/:id", asyncHandler(deleteContact));

export default router;
