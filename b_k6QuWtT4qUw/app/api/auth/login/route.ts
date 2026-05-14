import { NextRequest, NextResponse } from 'next/server';

// Mock user database for demo purposes
const mockUsers = [
  {
    id: '1',
    email: 'admin@hospital.com',
    password: 'password123',
    name: 'Hospital Admin',
    role: 'ROLE_ADMIN',
  },
  {
    id: '2',
    email: 'parent@example.com',
    password: 'password123',
    name: 'John Parent',
    role: 'ROLE_PARENT',
  },
  {
    id: '3',
    email: 'doctor@hospital.com',
    password: 'password123',
    name: 'Dr. Smith',
    role: 'ROLE_ADMIN',
  },
];

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find user in mock database
    const user = mockUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Generate a mock JWT token (in production, use a proper JWT library)
    const token = Buffer.from(
      JSON.stringify({ id: user.id, email: user.email, role: user.role })
    ).toString('base64');

    return NextResponse.json(
      {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: 'An error occurred during login' },
      { status: 500 }
    );
  }
}
