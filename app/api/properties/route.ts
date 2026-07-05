import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connection';
import { Property } from '@/lib/mongodb/models';

// GET /api/properties - List all properties with filters
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    // Build filters
    const filters: Record<string, unknown> = { status: 'active' };

    if (searchParams.get('city')) {
      filters.city = { $regex: searchParams.get('city'), $options: 'i' };
    }
    if (searchParams.get('province')) {
      filters.province = searchParams.get('province');
    }
    if (searchParams.get('property_type')) {
      filters.property_type = searchParams.get('property_type');
    }
    if (searchParams.get('transaction_type')) {
      filters.transaction_type = searchParams.get('transaction_type');
    }
    if (searchParams.get('minPrice')) {
      filters.price = { ...filters.price as object, $gte: Number(searchParams.get('minPrice')) };
    }
    if (searchParams.get('maxPrice')) {
      filters.price = { ...filters.price as object, $lte: Number(searchParams.get('maxPrice')) };
    }
    if (searchParams.get('bedrooms')) {
      filters.bedrooms = { $gte: Number(searchParams.get('bedrooms')) };
    }
    if (searchParams.get('bathrooms')) {
      filters.bathrooms = { $gte: Number(searchParams.get('bathrooms')) };
    }

    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Sorting
    const sortBy = searchParams.get('sort') || 'created_at';
    const sortOrder = searchParams.get('order') === 'asc' ? 1 : -1;

    const [properties, total] = await Promise.all([
      Property.find(filters)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .populate('agent_id', 'first_name last_name email phone')
        .lean(),
      Property.countDocuments(filters)
    ]);

    return NextResponse.json({
      success: true,
      data: properties,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching properties:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch properties' },
      { status: 500 }
    );
  }
}

// POST /api/properties - Create new property
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const property = await Property.create(body);

    return NextResponse.json({
      success: true,
      data: property
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating property:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create property' },
      { status: 500 }
    );
  }
}
