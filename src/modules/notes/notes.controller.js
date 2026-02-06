import { Router } from "express";
import * as NS from "./notes.services.js";


export const notesRouter = Router();

notesRouter.post("/createNote", NS.createNote);
notesRouter.patch("/updateNote/:noteId", NS.updateNote);
notesRouter.put("/replaceNote/:noteId", NS.replaceNote);
notesRouter.patch("/updateAllNotesTitle", NS.updateAllNotesTitle);
notesRouter.delete("/deleteNote/:noteId", NS.deleteNote);
notesRouter.get("/paginate-sort", NS.getPaginatedNotes);
notesRouter.get("/getNoteById/:id", NS.getNoteById);
notesRouter.get("/notebycontent", NS.getNoteByContent);
notesRouter.get("/note-with-user", NS.getNotesWithUserInfo);
notesRouter.get("/aggregate", NS.getNotesWithUserInfoAggregation);
notesRouter.delete("/deleteAllNotes", NS.deleteAllNotesForUser);
