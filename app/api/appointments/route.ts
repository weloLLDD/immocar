import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connection';
import { Appointment } from '@/lib/mongodb/models';

// GET /api/appointments - List all appointments
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const filters: Record<string, unknown> = {};

    if (searchParams.get('status')) {
      filters.status = searchParams.get('status');
    }
    if (searchParams.get('agent_id')) {
      filters.agent_id = searchParams.get('agent_id');
    }
    if (searchParams.get('property_id')) {
      filters.property_id = searchParams.get('property_id');
    }
    if (searchParams.get('date')) {
      filters.date = new Date(searchParams.get('date')!);
    }

    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const [appointments, total] = await Promise.all([
      Appointment.find(filters)
        .sort({ date: 1, time_slot: 1 })
        .skip(skip)
        .limit(limit)
        .populate('property_id', 'title address city price images')
        .populate('agent_id', 'first_name last_name email phone')
        .lean(),
      Appointment.countDocuments(filters)
    ]);

    return NextResponse.json({
      success: true,
      data: appointments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch appointments' },
      { status: 500 }
    );
  }
}

// POST /api/appointments - Create new appointment
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Check for conflicts
    const existingAppointment = await Appointment.findOne({
      agent_id: body.agent_id,
      date: new Date(body.date),
      time_slot: body.time_slot,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingAppointment) {
      return NextResponse.json(
        { success: false, error: 'This time slot is already booked' },
        { status: 409 }
      );
    }

    const appointment = await Appointment.create({
      ...body,
      date: new Date(body.date)
    });

    return NextResponse.json({
      success: true,
      data: appointment
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating appointment:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create appointment' },
      { status: 500 }
    );
  }
}
