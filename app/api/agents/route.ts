import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connection';
import { Agent } from '@/lib/mongodb/models';

// GET /api/agents - List all agents
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const filters: Record<string, unknown> = { is_active: true };

    if (searchParams.get('city')) {
      filters.city = searchParams.get('city');
    }

    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const [agents, total] = await Promise.all([
      Agent.find(filters)
        .sort({ rating: -1, created_at: -1 })
        .skip(skip)
        .limit(limit)
        .populate('agency_id', 'name logo city')
        .lean(),
      Agent.countDocuments(filters)
    ]);

    return NextResponse.json({
      success: true,
      data: agents,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching agents:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch agents' },
      { status: 500 }
    );
  }
}

// POST /api/agents - Create new agent
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const agent = await Agent.create(body);

    return NextResponse.json({
      success: true,
      data: agent
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating agent:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create agent' },
      { status: 500 }
    );
  }
}
