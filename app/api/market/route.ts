import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb/connection';
import { MarketData, Property } from '@/lib/mongodb/models';

// GET /api/market - Get market analysis
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    const propertyType = searchParams.get('property_type');

    // Get stored market data
    const marketData = await MarketData.find({
      ...(city && { city: { $regex: city, $options: 'i' } }),
      ...(propertyType && { property_type: propertyType })
    })
      .sort({ created_at: -1 })
      .limit(10)
      .lean();

    // Calculate real-time stats from properties
    const propertyFilters: Record<string, unknown> = { status: 'active' };
    if (city) propertyFilters.city = { $regex: city, $options: 'i' };
    if (propertyType) propertyFilters.property_type = propertyType;

    const stats = await Property.aggregate([
      { $match: propertyFilters },
      {
        $group: {
          _id: null,
          avgPrice: { $avg: '$price' },
          medianPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          avgPricePerSqft: {
            $avg: { $cond: [{ $gt: ['$surface_area', 0] }, { $divide: ['$price', '$surface_area'] }, 0] }
          },
          totalListings: { $sum: 1 },
          avgBedrooms: { $avg: '$bedrooms' },
          avgBathrooms: { $avg: '$bathrooms' }
        }
      }
    ]);

    // Get price by city
    const priceByCity = await Property.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$city',
          avgPrice: { $avg: '$price' },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Get price by property type
    const priceByType = await Property.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$property_type',
          avgPrice: { $avg: '$price' },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    return NextResponse.json({
      success: true,
      data: {
        current_stats: stats[0] || null,
        market_data: marketData,
        price_by_city: priceByCity,
        price_by_type: priceByType
      }
    });
  } catch (error) {
    console.error('Error fetching market data:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch market data' },
      { status: 500 }
    );
  }
}
