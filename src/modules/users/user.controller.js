import { Router } from "express";
import * as US from "./user.services.js";



export const userRouter = Router();


userRouter.post("/signUp", US.signUp)
userRouter.post("/login", US.login)
userRouter.patch("/updateUser", US.updateUser)
userRouter.delete("/deleteUser", US.deleteUser)
userRouter.get("/getUserData", US.getUserData)