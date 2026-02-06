import mongoose, { Types } from "mongoose";



const noteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        validate: {
            validator: function (value) {
                return value !== value.toUpperCase();
            },
            message: "Title must not be entirely uppercase"
        }
      
    },
    content: {
        type: String,
        required: true
    },
    userId: {
        type: Types.ObjectId,
        ref: "User",
        required: true
    }
},
    {
        timestamps: true,
        versionKey: false
    }
)


const noteModel = mongoose.model.Note || mongoose.model("Note", noteSchema);

export default noteModel;