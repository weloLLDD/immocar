import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connection';
import { ClientLead } from '@/lib/mongodb/models';

// GET /api/leads/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const lead = await ClientLead.findById(id)
      .populate('agent_id', 'first_name last_name email phone')
      .lean();

    if (!lead) {
      return NextResponse.json(
        { success: false, error: 'Lead not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: lead
    });
  } catch (error) {
    console.error('Error fetching lead:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch lead' },
      { status: 500 }
    );
  }
}

// PUT /api/leads/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();

    // Recalculate qualification score if relevant fields change
    if (body.budget_max || body.preferred_cities || body.property_types || body.timeline) {
      const existingLead = await ClientLead.findById(id);
      if (existingLead) {
        let score = 0;
        const updatedData = { ...existingLead.toObject(), ...body };
        if (updatedData.budget_max) score += 20;
        if (updatedData.preferred_cities?.length) score += 15;
        if (updatedData.property_types?.length) score += 15;
        if (updatedData.timeline) score += 20;
        if (updatedData.phone) score += 10;
        if (updatedData.bedrooms_min) score += 10;
        body.qualification_score = score;
      }
    }

    const lead = await ClientLead.findByIdAndUpdate(
      id,
      { ...body, updated_at: new Date() },
      { new: true, runValidators: true }
    );

    if (!lead) {
      return NextResponse.json(
        { success: false, error: 'Lead not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: lead
    });
  } catch (error) {
    console.error('Error updating lead:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update lead' },
      { status: 500 }
    );
  }
}

// DELETE /api/leads/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const lead = await ClientLead.findByIdAndDelete(id);

    if (!lead) {
      return NextResponse.json(
        { success: false, error: 'Lead not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Lead deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting lead:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete lead' },
      { status: 500 }
    );
  }
}
