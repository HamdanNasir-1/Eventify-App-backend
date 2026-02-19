import express from "express";
import {
  createEvent,
  getEvents,
  applyEvent,
  getMyRegistrations,
  getAllRegistrations,
  approveRegistration,
  deleteEvent,
  updateEvent,
  scanTicket,
  getAttendance
} from "../controllers/eventController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// EVENTS
router.post("/", protect, createEvent);
router.get("/", getEvents);
router.put("/:id", protect, updateEvent);
router.delete("/:id", protect, deleteEvent);

// STUDENT
router.post("/apply", protect, applyEvent);
router.get("/my-registrations", protect, getMyRegistrations);

// ADMIN REQUESTS
router.get("/registrations", protect, getAllRegistrations);
router.put("/approve/:id", protect, approveRegistration);

// QR SCANNER
router.post("/scan", protect, scanTicket);
router.get("/attendance", protect, getAttendance);


export default router;
