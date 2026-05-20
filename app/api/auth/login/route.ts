import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { RowDataPacket } from "mysql2";

interface LoginBody {
    email: string;
    password: string;
}

interface DBUser extends RowDataPacket {
    id: number;
    name: string;
    email: string;
    password: string;
    role: "user" | "admin";
}

export async function POST(req: NextRequest) {
    try {
        const body: LoginBody = await req.json();
        const { email, password } = body;

        const db = getDB();

        const [rows] = await db.execute<DBUser[]>(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (rows.length === 0) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        const user = rows[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return NextResponse.json(
                { error: "Invalid credentials" },
                { status: 401 }
            );
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role,
            },
            process.env.JWT_SECRET as string,
            { expiresIn: "1d" }
        );

        return NextResponse.json({
            message: "Login successful",
            token,
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Server error" },
            { status: 500 }
        );
    }
}