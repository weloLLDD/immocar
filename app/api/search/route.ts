import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connection';
import { Property, Agent } from '@/lib/mongodb/models';

// GET /api/search - Global search
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json({
        success: true,
        data: { properties: [], agents: [], suggestions: [] }
      });
    }

    // Search properties
    const properties = await Property.find({
      $and: [
        { status: 'active' },
        {
          $or: [
            { title: { $regex: query, $options: 'i' } },
            { city: { $regex: query, $options: 'i' } },
            { neighborhood: { $regex: query, $options: 'i' } },
            { description: { $regex: query, $options: 'i' } }
          ]
        }
      ]
    })
      .limit(5)
      .select('title city price property_type images bedrooms bathrooms')
      .lean();

    // Search agents
    const agents = await Agent.find({
      $or: [
        { first_name: { $regex: query, $options: 'i' } },
        { last_name: { $regex: query, $options: 'i' } },
        { specialties: { $in: [new RegExp(query, 'i')] } }
      ]
    })
      .limit(3)
      .select('first_name last_name photo rating specialties')
      .lean();

    // Get unique cities for suggestions
    const cities = await Property.distinct('city', {
      city: { $regex: query, $options: 'i' },
      status: 'active'
    });

    const suggestions = cities.slice(0, 5).map(city => ({
      type: 'city',
      label: city
    }));

    return NextResponse.json({
      success: true,
      data: {
        properties,
        agents,
        suggestions
      }
    });
  } catch (error) {
    console.error('Error in search:', error);
    return NextResponse.json(
      { success: false, error: 'Search failed' },
      { status: 500 }
    );
  }
}
