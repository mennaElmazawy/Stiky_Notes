

import { hash } from "bcrypt";
import userModel from "../../Db/models/users/users.model.js";
import { encrypt } from "./encryption.security.js";

import { compare } from "bcrypt";
import jwt from "jsonwebtoken";
let JWT_SECRET = "jwt_secret_key";


export const getUserId = (req) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Token not provided" });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = decoded.userId;
    if (!userId) {
        return res.status(401).json({ message: "user not found" })
    }
    return userId;
}


// 1. Signup (make sure that the email does not exist before) (Don’t forget to hash the password and encrypt the phone).


export const signUp = async (req, res, next) => {
    try {
        const { name, email, password, phone, age } = req.body;
        const isExist = await userModel.findOne({ email });
        if (isExist) {
            return res.status(409).json({ message: "Email already exists" })
        }

        const user = await userModel.create({
            name,
            email,
            password: await hash(password, 10),
            phone: encrypt(phone),
            age
        });

        return res.status(201).json({ message: "User Added successfully" })

    } catch (error) {
        return res.status(400).json({ message: "Error", error: error.message });

    }
}


//2. Create an API for authenticating users (Login) and return a JSON Web Token (JWT) that contains the userId and will expire
//after “1 hour”. (Get the email and the password from the body).


export const login = async (req, res, next) => {
    try {

        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const isMatch = await compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "1h" });
        return res.status(200).json({ message: "Login successful", token });
    } catch (error) {
        return res.status(400).json({ message: "Error", error: error.message });

    }
}


//3.Update logged-in user information (Except Password). (If user want to update the email, check the new email
//doesn’t exist before. (Get the id for the logged-in user (userId) from the token not the body) (send the token in the
//headers)

export const updateUser = async (req, res, next) => {
    try {
        const { name, email, age } = req.body;
        const userId = getUserId(req);
        if (!userId) {
            return res.status(400).json({ message: "user not found" });
        }
        if (req.body.password) {
            return res.status(400).json({ message: "Password cannot be updated" });
        }

        if (email) {
            const isExist = await userModel.findOne({ email });
            if (isExist && isExist._id.toString() !== userId.toString()) {
                return res.status(409).json({ message: "Email already exists" });
            }
        }

        const updatedUser = await userModel.findByIdAndUpdate(userId, { name, email, age }, { new: true }).select("-password");
        return res.status(200).json({ message: "User updated " });
    } catch (error) {
        return res.status(400).json({ message: "Error", error: error.message });

    }
}



//4.Delete logged-in user. (Get the id for the logged-in user (userId) from the token not the body) (send the token in
//the headers)

export const deleteUser = async (req, res, next) => {
    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(401).json({ message: "token is required" });
        }

        const deletedUser = await userModel.findByIdAndDelete(userId);
        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ message: "User deleted" });
    } catch (error) {
        return res.status(400).json({ message: "Error", error: error.message });
    }
}



//5.Get logged-in user data by his ID. (Get the id for the logged-in user (userId) from the token not the body) (send the
//token in the headers)

export const getUserData = async (req, res, next) => {

    try {
        const userId = getUserId(req);
        if (!userId) {
            return res.status(401).json({ message: "token is required" });
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json(user);
    } catch (error) {

        return res.status(400).json({ message: "Error", error: error.message });
    }
}

