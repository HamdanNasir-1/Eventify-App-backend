import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
  },

  // 👤 Individual registration
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

  // 👥 Team registration fields
  teamName: String,
  teamLeaderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  members: [String],  // names/emails of teammates
  teamSize: Number,

  status: {
    type: String,
    default: "pending",
  },

  ticketId: String,
  attendance: {
    type: Boolean,
    default: false,
  },

}, { timestamps: true });

export default mongoose.model("Registration", registrationSchema);
