import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { detectSchoolEmail } from "@/lib/student-email";
import { signUpSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = signUpSchema.parse(json);
    const email = payload.email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json({ error: "Email is already registered." }, { status: 409 });
    }

    const passwordHash = await hash(payload.password, 12);
    const isStudentCandidate = detectSchoolEmail(email);

    await prisma.user.create({
      data: {
        email,
        name: payload.name,
        passwordHash,
        subscriptionTier: "free",
        isStudentCandidate,
        studentVerified: false
      }
    });

    return NextResponse.json({ success: true, isStudentCandidate }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid registration payload." }, { status: 400 });
  }
}
