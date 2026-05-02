import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken.js";


const register = async (req, res) => {
    const { username, name, email, password } = req.body;

    const userExists = await prisma.user.findFirst({
        where: {
            OR: [
                {email},
                {username},
            ], 
        },
    });

    if (userExists) {
        return res
            .status(400)
            .json({ error: "User already exists with this email or username" });
    };

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
        data: {
            username,
            name,
            email,
            password: hashedPassword,
        },
    });

    const token = generateToken(user.id, res);

    res.status(201).json({
        status: "success",
        data: {
            user: {
                id: user.id,
                name: name,
                email: email,
            },
            token,
        },
    });
};

const login = async (req, res) => {
 
    try {
        const { email, password } = req.body;

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return res
                .status(401)
                .json({ error: "Invalid credentials" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res
                .status(401)
                .json({ error: "Invalid email or password" });
        }

        const token = generateToken(user.id, res);

        res.status(201)
            .json({
                status: "success",
                data: { 
                    id: user.id, 
                    username: user.username,
                    name: user.name,
                    email: user.email 
                },
                token,
            });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Internal server error" });
    }

}

const logout = async (req, res) => {
    res.cookie("jwt", "", {
        httpOnly: true,
        expires: new Date(0),
    });
    res.status(200).json({
        status: "success",
        message: "Logged out succesfully",
    });
};

const getMe = async (req, res) => {
  res.status(200).json({
    status: "success",
    data: req.user,
  });
};


export { register, login, logout, getMe}