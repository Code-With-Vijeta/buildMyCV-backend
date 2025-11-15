import mongoose from "mongoose";

const ResumeSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  template: { type: String, default: "modern" }, // Default template
  fullName: { type: String, default: "" },
  title: { type: String, default: "" },
  email: { type: String, default: "" },
  phone: { type: String, default: "" },
  location: { type: String, default: "" },
  linkedin: { type: String, default: "" },
  github: { type: String, default: "" },
  summary: { type: String, default: "" },
  profileImage: { type: String, default: "" }, // path to uploads
  education: [{
    degree: { type: String, default: "" },
    school: { type: String, default: "" },
    startYear: { type: String, default: "" },
    endYear: { type: String, default: "" },
    description: { type: String, default: "" }
  }],
  experience: [{
    title: { type: String, default: "" },
    company: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    description: { type: String, default: "" }
  }],
  skills: {
    type: Map,
    of: [String]
  },
  projects: [{
    name: { type: String, default: "" },
    link: { type: String, default: "" },
    description: { type: String, default: "" }
  }],
  public: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("Resume", ResumeSchema);