import { NextRequest, NextResponse } from 'next/server';

// Mock database
const registeredHospitals: any[] = [];

export async function POST(request: NextRequest) {
  try {
    const {
      hospitalName,
      email,
      password,
      contactPerson,
      phone,
      address,
      city,
      state,
      postalCode,
    } = await request.json();

    // Validation
    if (!email || !password || !hospitalName) {
      return NextResponse.json(
        { message: 'Hospital name, email, and password are required' },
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
    if (registeredHospitals.some((h) => h.email === email)) {
      return NextResponse.json(
        { message: 'Email already registered' },
        { status: 409 }
      );
    }

    // Create new hospital account
    const newHospital = {
      id: Date.now().toString(),
      hospitalName,
      email,
      password, // In production, hash this with bcrypt
      contactPerson,
      phone,
      address,
      city,
      state,
      postalCode,
      createdAt: new Date(),
      role: 'ROLE_ADMIN',
    };

    registeredHospitals.push(newHospital);

    // Generate mock JWT token
    const token = Buffer.from(
      JSON.stringify({ id: newHospital.id, email: newHospital.email, role: newHospital.role })
    ).toString('base64');

    return NextResponse.json(
      {
        token,
        user: {
          id: newHospital.id,
          email: newHospital.email,
          name: newHospital.hospitalName,
          role: newHospital.role,
        },
        message: 'Hospital registered successfully',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Hospital registration error:', error);
    return NextResponse.json(
      { message: 'An error occurred during registration' },
      { status: 500 }
    );
  }
}
