import noteModel from "../../Db/models/notes/notes.model.js";
import { getUserId } from "../users/user.services.js";
import mongoose from "mongoose";



//1. Create a Single Note (Get the id for the logged-in user (userId) from the token not the body) (send the token in the
//headers)



export const createNote = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: "Title and content are required" });
        }
        const note = await noteModel.create({ title, content, userId });
        return res.status(201).json({ message: "Note created " });

    } catch (error) {
        return res.status(400).json({ message: "Error", error: error.message });
    }
}



//2.Update a single Note by its id and return the updated note. (Only the owner of the note can make this operation)
//(Get the id for the logged-in user (userId) from the token not the body)

export const updateNote = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        const { noteId } = req.params;
        const { title, content } = req.body;

        if (!noteId) {
            return res.status(400).json({ message: "Note ID is required" });
        }
        if (!title || !content) {
            return res.status(400).json({ message: "Title and content are required" });
        }


       const note = await noteModel.findById(noteId);

        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId.toString()) {
            return res.status(403).json({message: "You are not the owner"});
        }
        const updatedNote = await noteModel.findByIdAndUpdate(
            noteId,
            { title, content },
            { new: true }
        );

        return res.status(200).json({ message: "updated ",updatedNote });



    } catch (error) {
        return res.status(400).json({ message: "Error updating note", error: error.message });
    }
}



//3.Replace the entire note document with the new data provided in the request body. (Only the owner of the note can
//make this operation) (Get the id for the logged-in user (userId) from the token not the body)

export const replaceNote = async (req, res, next) => {

    try {
        const userId = getUserId(req);
        const { noteId } = req.params;
        const { title, content } = req.body;

        if (!noteId) {
            return res.status(400).json({ message: "Note ID is required" });
        }
        if (!title || !content) {
            return res.status(400).json({ message: "Title and content are required" });
        }

        const note = await noteModel.findById(noteId);

        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        if (note.userId.toString() !== userId.toString()) {
            return res.status(403).json({message: "You are not the owner"});
        }
        const replacedNote = await noteModel.findOneAndReplace(
            { _id: noteId }, 
            {
                title,
                content,
                userId:req.body.userId
            },
            { new: true }
        );
        return res.status(200).json({ replacedNote });

    } catch (error) {
        return res.status(400).json({ message: "Error replacing note", error: error.message });
    }
}



//4.Updates the title of all notes created by a logged-in user.) (Get the new Title from the body) (Get the id for the
//logged-in user (userId) from the token not the body)


export const updateAllNotesTitle = async (req, res, next) => {
    try {
        
        const userId = getUserId(req);
        const { title } = req.body;
        if (!title) {
            return res.status(400).json({ message: "Title is required" });
        }
        const result = await noteModel.updateMany(
            { userId },
            { $set: { title } },
            { runValidators: true }
        );
        if (result.matchedCount === 0) {
            return res.status(404).json({ message: "No notes found " });
        }
        return res.status(200).json({ message: "All notes updated", modifiedCount: result.modifiedCount });
    } catch (error) {
        return res.status(400).json({ message: "Error updating notes titles", error: error.message });
        
    }
}



//5.Delete a single Note by its id and return the deleted note. (Only the owner of the note can make this operation)
//(Get the id for the logged-in user from the token not the body)


export const deleteNote = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        const { noteId } = req.params;
        if (!noteId) {
            return res.status(400).json({ message: "Note ID is required" });
        }
        const note = await noteModel.findById(noteId);

        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }
        if (note.userId.toString() !== userId.toString()) {
            return res.status(403).json({message: "You are not the owner"});
        }
        const deletedNote = await noteModel.findByIdAndDelete(noteId);
        return res.status(200).json({ message: "deleted", deletedNote });

    } catch (error) {
        return res.status(400).json({ message: "Error deleting note", error: error.message });
    }
}



//6.Retrieve a paginated list of notes for the logged-in user, sorted by “createdAt”in descending order. (Get page and
// limit from query parameters) (Get the id for the logged-in user (userId) from the token not the body) (send the
// token in the headers)


export const getPaginatedNotes = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        const { page = 1, limit = 3 } = req.query
        const skip = (page - 1) * limit;

        if (page <= 0 || limit <= 0) {
            return res.status(400).json({ message: "Page and limit must be positive numbers" });
        }


        const notes = await noteModel.find({ userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({ notes });
    } catch (error) {
        return res.status(400).json({ message: "Error retrieving notes", error: error.message });
        
    }
}






//7. Get a note by its id. (Only the owner of the note can make this operation) (Get the id for the logged-in user (userId)
//from the token not the body)

export const getNoteById = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ message: "Note ID is required" });
        }
        const note = await noteModel.findById(id);

        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }
        if (note.userId.toString() !== userId.toString()) {
            return res.status(403).json({message: "You are not the owner"});
        }
        return res.status(200).json( note );
    } catch (error) {
        return res.status(400).json({ message: "Error retrieving note", error: error.message });
        
    }
}


//8.Get a note for logged-in user by its content. (Get the id for the logged-in user (userId) from the token not the body)

export const getNoteByContent = async (req, res, next) => {

    try {
        const userId = getUserId(req);
        const { content } = req.query;
        if (!content) {
            return res.status(400).json({ message: "Content is required" });
        }
        const note = await noteModel.findOne({ userId, content });
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }

        return res.status(200).json(note);
    } catch (error) {
        return res.status(400).json({ message: "Error retrieving note", error: error.message });
        
    }
}


//9.Retrieves all notes for the logged-in user with user information, selecting only the “title, userId and createdAt”
// from the note and the “email” from the user. (Get the id for the logged-in user (userId) from the token not the
// body)

export const getNotesWithUserInfo = async (req, res, next) => {

    try {
        const userId = getUserId(req);
        const notes = await noteModel.find({ userId })
            .select("title userId createdAt")       
            .populate({
                path: "userId",                   
                select: "email -_id"                  
            });
            if (notes.length === 0) {
                return res.status(404).json({ message: "No notes found for the user" });
            }
        return res.status(200).json(notes);
    } catch (error) {
        return res.status(400).json({ message: "Error retrieving notes with user info", error: error.message });
        
    }
}


//10.Using aggregation, retrieves all notes for the logged-in user with user information (name and email) and allow
//searching notes by the title.


export const getNotesWithUserInfoAggregation = async (req, res, next) => {

    try {
        const userId = getUserId(req);
        const { title } = req.query;
        const matchStage = {
            userId: new mongoose.Types.ObjectId(userId)
        };
        if (title) {
            matchStage.title = title;
        }
        const notes = await noteModel.aggregate([
            { $match: matchStage },
            { $lookup: {
                from: "users",
                localField: "userId",
                foreignField: "_id",
                as: "userInfo"
            }},
            { $unwind: "$userInfo" },
            { $project: {
                title: 1,
                content: 1,
                createdAt: 1,
                "userInfo.name": 1,
                "userInfo.email": 1
            }}
        ]);
        if (notes.length === 0) {
            return res.status(404).json({ message: "No notes found for the user" });
        }
        return res.status(200).json(notes);
        
    } catch (error) {
        return res.status(400).json({ message: "Error retrieving notes with user info", error: error.message });
        
    }
}

//11.Delete all notes for the logged-in user. (Get the id for the logged-in user (userId) from the token not the body)

export const deleteAllNotesForUser = async (req, res, next) => {

    try {
        const userId = getUserId(req);
        const result = await noteModel.deleteMany({ userId });
        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "No notes found for the user" });
        }
        return res.status(200).json({ message: "deleted" });
    } catch (error) {
        return res.status(400).json({ message: "Error deleting notes", error: error.message });
        
    }
}



