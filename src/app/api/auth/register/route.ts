import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleRouteError, jsonError, setSessionCookie } from "@/lib/auth";
import { User } from "@/models/User";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      name?: string;
      email?: string;
      password?: string;
    };
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (name.length < 2) return jsonError("Please enter your full name.", 400);
    if (!EMAIL_RE.test(email)) return jsonError("Please enter a valid email address.", 400);
    if (password.length < 8) {
      return jsonError("Password must be at least 8 characters long.", 400);
    }

    await connectDB();
    const exists = await User.exists({ email });
    if (exists) return jsonError("An account with this email already exists.", 409);

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash });

    const authUser = { id: user._id.toString(), name: user.name, email: user.email };
    const res = NextResponse.json({ user: authUser }, { status: 201 });
    setSessionCookie(res, authUser);
    return res;
  } catch (err) {
    if ((err as { code?: number })?.code === 11000) {
      return jsonError("An account with this email already exists.", 409);
    }
    return handleRouteError(err);
  }
}
