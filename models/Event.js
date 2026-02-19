import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: String,
  description: String,
  date: String,
  time: String,
  venue: String,

  // ⭐ NEW FIELDS
  type: {
    type: String,
    enum: ["individual", "team"],
    default: "individual",
  },

  maxSeats: Number,      // for individual events
  maxTeams: Number,      // for hackathons
  teamSizeLimit: Number, // max members per team

}, { timestamps: true });

export default mongoose.model("Event", eventSchema);
