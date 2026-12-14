import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleRouteError, jsonError, setSessionCookie } from "@/lib/auth";
import { User } from "@/models/User";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
    };
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";
    if (!email || !password) return jsonError("Email and password are required.", 400);

    await connectDB();
    const user = await User.findOne({ email }).select("+passwordHash");
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !valid) return jsonError("Invalid email or password.", 401);

    const authUser = { id: user._id.toString(), name: user.name, email: user.email };
    const res = NextResponse.json({ user: authUser });
    setSessionCookie(res, authUser);
    return res;
  } catch (err) {
    return handleRouteError(err);
  }
}
