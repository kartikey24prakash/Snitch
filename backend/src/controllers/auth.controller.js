import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { config } from "../config/config.js";
import asyncHandler from "../utils/asyncHandler.js";


async function sendTokenResponse(user, res, message) {

    const token = jwt.sign({
        id: user._id,
    }, config.JWT_SECRET, {
        expiresIn: "7d"
    })

    res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    })

    res.status(201).json({
        message,
        success: true,
        user: {
            id: user._id,
            email: user.email,
            contact: user.contact,
            fullname: user.fullname,
            role: user.role
        }
    })

}



export const register = async (req,res) =>{
    const { email, contact, password, fullname,isSeller } = req.body;

    try{
        const existingUser = await userModel.findOne({
            $or:[
                {email},
                {contact}
            ]
        })
        if(existingUser){
            return res.status(400).json({message:"User already exists"})
        }

        const user = await userModel.create({
            email,
            contact,
            password,
            fullname,
            role: isSeller ? "seller" : "buyer"
        })

        await sendTokenResponse(user, res, "User registered successfully")
        
    }catch(error){
        console.error("Error in register controller", error);
        res.status(500).json({message:"Internal server error"})
    }
}



export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
        return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
        return res.status(400).json({ message: "Invalid email or password" });
    }

    await sendTokenResponse(user, res, "User logged in successfully")
})

export const logout = (req, res) => {
    res.clearCookie("token", { httpOnly: true, sameSite: "lax" });
    res.status(200).json({ message: "Logged out successfully", success: true });
};

export const googleCallback = asyncHandler(async (req, res) => {
    const { id, displayName, emails, photos } = req.user
    const email = emails[ 0 ].value;

    let user = await userModel.findOne({
        email
    })

    if (!user) {
        user = await userModel.create({
            email,
            googleId: id,
            fullname: displayName,
        })
    }

    const token = jwt.sign({
        id: user._id,
    }, config.JWT_SECRET, {
        expiresIn: "7d"
    })

    res.cookie("token", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    })

    const redirectBase = config.NODE_ENV === "production"
        ? config.CLIENT_URL
        : "http://localhost:5173";

    res.redirect(redirectBase + "/")
})


export const getMe = asyncHandler(async (req, res) => {
    const user = req.user;

    res.status(200).json({
        message: "User fetched successfully",
        success: true,
        user: {
            id: user._id,
            email: user.email,
            contact: user.contact,
            fullname: user.fullname,
            role: user.role,
            googleId: user.googleId,
            createdAt: user.createdAt
        }
    })
})

export const updateMe = asyncHandler(async (req, res) => {
    const { fullname, contact } = req.body;

    const user = await userModel.findByIdAndUpdate(
        req.user._id,
        { ...(fullname && { fullname }), ...(contact && { contact }) },
        { new: true, runValidators: true }
    ).select("-password");

    return res.status(200).json({
        message: "Profile updated successfully",
        success: true,
        user,
    });
});

export const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Both passwords are required", success: false });
    }

    const user = await userModel.findById(req.user._id);

    if (!user.password) {
        return res.status(400).json({ message: "Account uses Google sign-in. Cannot change password.", success: false });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
        return res.status(400).json({ message: "Current password is incorrect", success: false });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({ message: "Password changed successfully", success: true });
});