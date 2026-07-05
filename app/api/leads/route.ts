import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connection';
import { ClientLead } from '@/lib/mongodb/models';

// GET /api/leads - List all leads
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const filters: Record<string, unknown> = {};

    if (searchParams.get('status')) {
      filters.status = searchParams.get('status');
    }
    if (searchParams.get('source')) {
      filters.source = searchParams.get('source');
    }
    if (searchParams.get('agent_id')) {
      filters.agent_id = searchParams.get('agent_id');
    }

    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const sortBy = searchParams.get('sort') || 'created_at';
    const sortOrder = searchParams.get('order') === 'asc' ? 1 : -1;

    const [leads, total] = await Promise.all([
      ClientLead.find(filters)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .populate('agent_id', 'first_name last_name email')
        .lean(),
      ClientLead.countDocuments(filters)
    ]);

    // Calculate stats
    const stats = await ClientLead.aggregate([
      { $group: {
        _id: '$status',
        count: { $sum: 1 }
      }}
    ]);

    return NextResponse.json({
      success: true,
      data: leads,
      stats: stats.reduce((acc: Record<string, number>, s: { _id: string; count: number }) => {
        acc[s._id] = s.count;
        return acc;
      }, {}),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching leads:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}

// POST /api/leads - Create new lead
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Calculate initial qualification score
    let score = 0;
    if (body.budget_max) score += 20;
    if (body.preferred_cities?.length) score += 15;
    if (body.property_types?.length) score += 15;
    if (body.timeline) score += 20;
    if (body.phone) score += 10;
    if (body.bedrooms_min) score += 10;

    const lead = await ClientLead.create({
      ...body,
      qualification_score: score
    });

    return NextResponse.json({
      success: true,
      data: lead
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating lead:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create lead' },
      { status: 500 }
    );
  }
}
