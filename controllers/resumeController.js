import Resume from "../models/Resume.js";

// Resume Schema ke anusaar default values, jise frontend expect karta hai
const DEFAULT_RESUME_DATA = {
    template: "modern",
    fullName: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    summary: "",
    profileImage: "",
    education: [],
    experience: [],
    skills: {}, 
    projects: [],
    public: false,
    // Yeh woh fields hain jo aapke Editor.jsx mein use ho rahe hain lekin schema mein nahi the
    color: "#007bff", 
    font: "Arial", 
};

// Utility: Response ko frontend ke liye flat format mein laata hai (Aur defaults merge karta hai)
const flattenResponse = (resume) => {
    const resumeObject = resume.toObject();
    
    // STEP 1: Default data aur DB data ko merge karein
    let finalObject = { ...DEFAULT_RESUME_DATA, ...resumeObject };

    // STEP 2: Skills Map ko plain object mein convert karta hai
    if (finalObject.skills && finalObject.skills instanceof Map) {
        finalObject.skills = Object.fromEntries(resume.skills);
    }
    
    // STEP 3: Mongoose ke extra fields hata dein
    // 🛑 CRITICAL FIX: 'owner' field ko delete karna band karein taki Editor.jsx authentication check kar sake.
    delete finalObject.__v; 

    return finalObject;
}

// 1. CREATE RESUME 
export const createResume = async (req, res) => {
    try {
        const dataForSaving = { owner: req.user._id };

        for (const key in req.body) {
            if (req.body[key] !== null && req.body[key] !== undefined) {
                dataForSaving[key] = req.body[key];
            }
        }
        
        const resume = await Resume.create(dataForSaving);
        
        res.json(flattenResponse(resume)); 
    } catch (err) {
        console.error("Create Resume ERROR (Mongoose Failure):", err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// 2. GET USER RESUMES (Fixed for complete response structure)
export const getUserResumes = async (req, res) => {
    try {
        const resumes = await Resume.find({ owner: req.user._id }).sort({
            updatedAt: -1,
        });
        
        // Ensure that even dashboard cards get a complete object
        const transformedResumes = resumes.map(flattenResponse); 

        res.json(transformedResumes);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// 3. GET RESUME BY ID (CRITICAL FIX: Merging with defaults)
export const getResumeById = async (req, res) => {
    try {
        // 'owner' field ko populate karna zaroori hai taki woh object ki tarah aaye
        const resume = await Resume.findById(req.params.id).populate(
            "owner",
            "name email"
        );
        if (!resume) return res.status(404).json({ message: "Resume not found" });

        // CRITICAL: Fetch kiye gaye data ko defaults ke saath merge karein
        const resumeObject = flattenResponse(resume); 

        if (!resumeObject.public) {
            if (
                !req.user ||
                // Yahan authorization check ke liye 'owner' field zaroori hai
                resumeObject.owner && req.user._id.toString() !== resumeObject.owner._id.toString()
            ) {
                return res.status(403).json({ message: "This resume is private" });
            }
        }
        res.json(resumeObject);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// 4. UPDATE RESUME (Using $set)
export const updateResume = async (req, res) => {
    try {
        const resumeId = req.params.id;
        const ownerId = req.user._id;

        const updateData = {};

        for (const key in req.body) {
            const value = req.body[key];
            
            if (value === null || value === undefined) {
                continue;
            }

            // Direct $set update for flat schema
            updateData[key] = value;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(200).json({ message: "No changes detected." });
        }

        const updatedResume = await Resume.findOneAndUpdate(
            { _id: resumeId, owner: ownerId }, 
            { $set: updateData }, 
            { new: true, runValidators: true }
        ).populate("owner", "name email");

        if (!updatedResume) {
            return res.status(404).json({ message: "Resume not found or unauthorized" });
        }
        
        // Response ko merge karke bhejein
        res.json(flattenResponse(updatedResume));
    } catch (err) {
        console.error("Update Resume ERROR (Mongoose Failure):", err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

export const deleteResume = async (req, res) => {
    try {
        const resume = await Resume.findById(req.params.id);

        if (!resume) {
            return res.status(404).json({ message: "Resume not found" });
        }

        if (resume.owner.toString() !== req.user._id.toString()) {
            return res
                .status(403)
                .json({ message: "You are not authorized to delete this resume." });
        }

        await Resume.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: "Resume deleted successfully." });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};