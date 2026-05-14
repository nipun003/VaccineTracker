import { NextRequest, NextResponse } from 'next/server';

// Mock database
const registeredParents: any[] = [];

export async function POST(request: NextRequest) {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      relationshipToChild,
      childName,
      childDateOfBirth,
    } = await request.json();

    // Validation
    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { message: 'First name, last name, email, and password are required' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    // Check if email already exists
    if (registeredParents.some((p) => p.email === email)) {
      return NextResponse.json(
        { message: 'Email already registered' },
        { status: 409 }
      );
    }

    // Create new parent account
    const newParent = {
      id: Date.now().toString(),
      firstName,
      lastName,
      email,
      password, // In production, hash this with bcrypt
      phone,
      relationshipToChild,
      childName,
      childDateOfBirth,
      createdAt: new Date(),
      role: 'ROLE_PARENT',
    };

    registeredParents.push(newParent);

    // Generate mock JWT token
    const token = Buffer.from(
      JSON.stringify({ id: newParent.id, email: newParent.email, role: newParent.role })
    ).toString('base64');

    return NextResponse.json(
      {
        token,
        user: {
          id: newParent.id,
          email: newParent.email,
          name: `${newParent.firstName} ${newParent.lastName}`,
          role: newParent.role,
        },
        message: 'Parent account created successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Parent registration error:', error);
    return NextResponse.json(
      { message: 'An error occurred during registration' },
      { status: 500 }
    );
  }
}
