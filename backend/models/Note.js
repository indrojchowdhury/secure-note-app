
import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        content: {
            type: String,
            required: true
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

noteSchema.index({ userId: 1, createdAt: -1 });
noteSchema.index({ createdAt: -1 });

const Note = mongoose.model("Note", noteSchema);

export default Note;
