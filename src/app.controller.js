
import checkConnection from "./Db/connectionDB.js";
import express from 'express'
import { userRouter } from "./modules/users/user.controller.js";
import { notesRouter } from "./modules/notes/notes.controller.js";


const app = express()
const port = 3000


const bootstrap = () => {
    
    app.use(express.json());

    checkConnection();


    app.use("/users", userRouter);
    app.use("/notes", notesRouter);



    app.use("{/*demo}", (req, res) => {
        res.status(404).json({ message: `Url ${req.originalUrl} not found ` })
    })
    app.listen(port, () => console.log(`Example app listening on port ${port}!`))


}

export default bootstrap;