import Event from "../models/Event.js";
// CREATE EVENT (Admin)
export const createEvent = async (req, res) => {
    console.log("Create event API hit");
    try {
        const { title, description, date, time, venue, maxSeats } = req.body;

        const event = await Event.create({
            title,
            description,
            date,
            time,
            venue,
            maxSeats,
            createdBy: req.userId,
        });

        res.status(201).json(event);
    } catch (error) {
        console.log(error);   // 👈 add this line
        res.status(500).json({ message: "Error creating event", error });
    }

};
// GET ALL EVENTS
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Error fetching events" });
  }
};
import Registration from "../models/Registration.js";

// STUDENT APPLY EVENT
export const applyEvent = async (req, res) => {
  try {
    const { eventId, teamName, members } = req.body;
    const event = await Event.findById(eventId);

    if (!event) return res.status(404).json({ message: "Event not found" });

    // ⭐ INDIVIDUAL EVENT
    if (event.type === "individual") {
      const total = await Registration.countDocuments({ eventId });
      if (total >= event.maxSeats)
        return res.status(400).json({ message: "Event Full 🚫" });

      const exists = await Registration.findOne({
        studentId: req.userId,
        eventId,
      });

      if (exists)
        return res.status(400).json({ message: "Already applied" });

      const reg = await Registration.create({
        eventId,
        studentId: req.userId,
        status: "pending",
      });

      return res.json(reg);
    }

    // ⭐ TEAM EVENT (HACKATHON)
    if (event.type === "team") {
      const totalTeams = await Registration.countDocuments({ eventId });
      if (totalTeams >= event.maxTeams)
        return res.status(400).json({ message: "Team slots full 🚫" });

      if (!teamName || !members || members.length === 0)
        return res.status(400).json({ message: "Team details required" });

      if (members.length > event.teamSizeLimit)
        return res.status(400).json({ message: "Team size exceeded" });

      const reg = await Registration.create({
        eventId,
        teamName,
        teamLeaderId: req.userId,
        members,
        teamSize: members.length,
        status: "pending",
      });

      return res.json(reg);
    }

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Apply error" });
  }
};



// ADMIN: GET ALL REGISTRATIONS
export const getRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("studentId", "name email collegeId")
      .populate("eventId", "title date venue");

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: "Error fetching registrations" });
  }
};

// APPROVE REGISTRATION
import { v4 as uuidv4 } from "uuid";

export const approveRegistration = async (req, res) => {
  try {
    const reg = await Registration.findById(req.params.id);

    if (!reg) {
      return res.status(404).json({ message: "Registration not found" });
    }

    // ⭐ generate ticket for BOTH individual + team
    reg.status = "approved";
    reg.ticketId = uuidv4();

    await reg.save();

    res.json({ message: "Registration approved 🎉" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error approving registration" });
  }
};

// STUDENT: GET MY REGISTRATIONS
export const getMyRegistrations = async (req, res) => {
  try {
    const regs = await Registration.find({ studentId: req.userId })
      .populate("eventId", "title date venue");

    res.json(regs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching my registrations" });
  }
};
// SCAN QR TICKET (ADMIN)
export const scanTicket = async (req, res) => {
  try {
    const { ticketId } = req.body;

    const registration = await Registration.findOne({ ticketId });

    if (!registration) {
      return res.status(404).json({ message: "Invalid Ticket ❌" });
    }

    if (registration.attendance) {
      return res.json({ message: "Already Entered ⚠️" });
    }

    registration.attendance = true;
    await registration.save();

    res.json({ message: "Entry Allowed ✅" });
  } catch (error) {
    res.status(500).json({ message: "Scan error" });
  }
};
// UPDATE EVENT
export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating event" });
  }
};

// DELETE EVENT
export const deleteEvent = async (req, res) => {
  try {
    const eventId = req.params.id;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // ⭐ DELETE ALL REGISTRATIONS OF THIS EVENT
    await Registration.deleteMany({ eventId });

    // ⭐ DELETE EVENT
    await Event.findByIdAndDelete(eventId);

    res.json({ message: "Event & registrations deleted 🗑️" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting event" });
  }
};

export const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("studentId", "name email")
      .populate("eventId", "title date venue")
      .sort({ createdAt: -1 });

    console.log("Registrations fetched:", registrations.length); // DEBUG

    res.json(registrations);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching registrations" });
  }
};
export const getAttendance = async (req, res) => {
  try {
    const regs = await Registration.find({ status: "approved" })
      .populate("eventId", "title")
      .populate("studentId", "name email");

    res.json(regs);
  } catch (error) {
    res.status(500).json({ message: "Error fetching attendance" });
  }
};
