import { NextRequest, NextResponse } from 'next/server';

// Property image URLs from Pexels (stock photos)
const PROPERTY_IMAGES = {
  house: [
    'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/323780/pexels-photo-323780.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/53464/pexels-photo-53464.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1029548/pexels-photo-1029548.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  apartment: [
    'https://images.pexels.com/photos/1918291/pexels-photo-1918291.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/157146/pexels-photo-157146.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2724749/pexels-photo-2724749.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/6857563/pexels-photo-6857563.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  condo: [
    'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/439227/pexels-photo-439227.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/541530/pexels-photo-541530.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  luxury: [
    'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1707596/pexels-photo-1707596.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3457780/pexels-photo-3457780.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3559236/pexels-photo-3559236.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/5698692/pexels-photo-5698692.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/6053649/pexels-photo-6053649.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  modern: [
    'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/210699/pexels-photo-210699.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3559236/pexels-photo-3559236.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  interior: [
    'https://images.pexels.com/photos/157146/pexels-photo-157146.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1571458/pexels-photo-1571458.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2440471/pexels-photo-2440471.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2724749/pexels-photo-2724749.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/271672/pexels-photo-271672.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  pool: [
    'https://images.pexels.com/photos/261327/pexels-photo-261327.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1520956/pexels-photo-1520956.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  basement: [
    'https://images.pexels.com/photos/157146/pexels-photo-157146.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  kitchen: [
    'https://images.pexels.com/photos/2723699/pexels-photo-2723699.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1075978/pexels-photo-1075978.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  bedroom: [
    'https://images.pexels.com/photos/2631746/pexels-photo-2631746.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/271696/pexels-photo-271696.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/541530/pexels-photo-541530.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  bathroom: [
    'https://images.pexels.com/photos/191047/pexels-photo-191047.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/3559236/pexels-photo-3559236.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
};

const PROPERTY_TITLES = {
  house: ['Maison contemporaine', 'Villa moderne', 'Maison familiale', 'Propriete de charme'],
  apartment: ['Appartement lumineux', 'Loft urbain', 'Condo moderne', 'Appartement de standing'],
  condo: ['Condo premium', 'Appartement vue ville', 'Condo de luxe', 'Penthouse'],
  luxury: ['Maison de luxe', 'Propriete exclusive', 'Villa prestigieuse', 'Domaine prive'],
  modern: ['Residence moderne', 'Maison design', 'Architecture contemporaine', 'Maison minimaliste'],
};

const CITIES = ['Montreal', 'Quebec', 'Toronto', 'Vancouver', 'Ottawa', 'Calgary', 'Edmonton'];

function generateProperty(index: number, type: string = 'house') {
  const imageType = type in PROPERTY_IMAGES ? type : 'house';
  const images = PROPERTY_IMAGES[imageType as keyof typeof PROPERTY_IMAGES] || PROPERTY_IMAGES.house;
  const titles = PROPERTY_TITLES[imageType as keyof typeof PROPERTY_TITLES] || PROPERTY_TITLES.house;

  const image = images[index % images.length];
  const title = titles[index % titles.length];
  const city = CITIES[index % CITIES.length];

  const price = Math.floor(300000 + Math.random() * 1200000);
  const bedrooms = Math.floor(2 + Math.random() * 4);
  const bathrooms = Math.floor(1 + Math.random() * 3);
  const surfaceArea = Math.floor(1000 + Math.random() * 3000);

  return {
    _id: `prop_${index}_${Date.now()}`,
    title: `${title} - ${city}`,
    description: `Superbe ${title.toLowerCase()} situee a ${city}. Cette propriete offre ${bedrooms} chambres et ${bathrooms} salles de bain, reparties sur ${surfaceArea} pieds carres. Amenitee avec finitions haut de gamme.`,
    price,
    property_type: type,
    transaction_type: 'sale',
    bedrooms,
    bathrooms,
    surface_area: surfaceArea,
    city,
    province: 'QC',
    image,
    images: [image, ...images.slice(0, 3)],
    features: {
      garage: Math.random() > 0.3,
      pool: Math.random() > 0.7,
      basement: Math.random() > 0.5,
      air_conditioning: true,
      parking: true,
    },
    year_built: Math.floor(1990 + Math.random() * 34),
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'house';
  const count = parseInt(searchParams.get('count') || '10');

  const properties = [];
  for (let i = 0; i < count; i++) {
    properties.push(generateProperty(i, type));
  }

  return NextResponse.json({
    success: true,
    data: properties,
    type,
    total: count
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { preferences, count = 5 } = body;

  // Determine property type from preferences
  let type = 'house';
  const prefLower = (preferences || '').toLowerCase();

  if (prefLower.includes('condo') || prefLower.includes('apartment')) {
    type = 'condo';
  } else if (prefLower.includes('lux') || prefLower.includes('premium')) {
    type = 'luxury';
  } else if (prefLower.includes('modern') || prefLower.includes('contemp')) {
    type = 'modern';
  } else if (prefLower.includes('interior') || prefLower.includes('inside')) {
    type = 'interior';
  } else if (prefLower.includes('pool') || prefLower.includes('swimming')) {
    type = 'pool';
  } else if (prefLower.includes('kitchen')) {
    type = 'kitchen';
  } else if (prefLower.includes('bedroom')) {
    type = 'bedroom';
  } else if (prefLower.includes('bathroom')) {
    type = 'bathroom';
  }

  const properties = [];
  for (let i = 0; i < count; i++) {
    properties.push(generateProperty(i, type));
  }

  return NextResponse.json({
    success: true,
    data: properties,
    type,
    preferences
  });
}
