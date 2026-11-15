import {
  User,
  StudentProfile,
  City,
  College,
  AccommodationListing,
  ServiceListing,
  TransportRoute,
} from '../models/index.js';
import {
  UserRole,
  UserStatus,
  AccommodationType,
  TargetGender,
  Amenity,
  ServiceCategory,
  TransitMode,
  DietaryPreference,
  SleepSchedule,
  CleanlinessStandard,
  VerificationStatus,
} from '@urbanmate/shared';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { logger } from '../utils/logger.js';

export async function runSeeder(): Promise<void> {
  logger.info('Starting UrbanMate Database Seeding...');

  try {
    await connectDatabase();

    // Clean existing seed collections
    await Promise.all([
      User.deleteMany({}),
      StudentProfile.deleteMany({}),
      City.deleteMany({}),
      College.deleteMany({}),
      AccommodationListing.deleteMany({}),
      ServiceListing.deleteMany({}),
      TransportRoute.deleteMany({}),
    ]);
    logger.info('Cleared existing collections for fresh seeding.');

    // 1. Seed Core Users
    const adminPasswordHash = await User.hashPassword('Admin@123456');
    const studentPasswordHash = await User.hashPassword('Student@123456');
    const ownerPasswordHash = await User.hashPassword('Owner@123456');

    const admin = await User.create({
      email: 'admin@urbanmate.internal',
      passwordHash: adminPasswordHash,
      fullName: 'UrbanMate SuperAdmin',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      phoneNumber: '+91 99999 00001',
    });

    const student = await User.create({
      email: 'student@college.edu',
      passwordHash: studentPasswordHash,
      fullName: 'Aryan Sharma',
      role: UserRole.STUDENT,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      phoneNumber: '+91 98450 11111',
    });

    const owner = await User.create({
      email: 'owner@urbanmate.internal',
      passwordHash: ownerPasswordHash,
      fullName: 'Rajesh Malhotra',
      role: UserRole.SERVICE_PROVIDER,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      phoneNumber: '+91 98450 22222',
    });

    logger.info(`Seeded 3 users (Admin: ${admin.email}, Student: ${student.email}, Owner: ${owner.email})`);

    // 2. Seed Cities
    const [bengaluru, delhi, pune] = await Promise.all([
      City.create({
        name: 'Bengaluru',
        state: 'Karnataka',
        location: { type: 'Point', coordinates: [77.5946, 12.9716] },
        popularLocalities: ['Koramangala', 'HSR Layout', 'BTM Layout', 'SG Palya', 'Indiranagar'],
        isActive: true,
      }),
      City.create({
        name: 'Delhi NCR',
        state: 'Delhi',
        location: { type: 'Point', coordinates: [77.209, 28.6139] },
        popularLocalities: ['North Campus', 'Kamla Nagar', 'South Campus', 'Satya Niketan', 'Noida Sec 62'],
        isActive: true,
      }),
      City.create({
        name: 'Pune',
        state: 'Maharashtra',
        location: { type: 'Point', coordinates: [73.8567, 18.5204] },
        popularLocalities: ['FC Road', 'Kothrud', 'Viman Nagar', 'Aundh', 'Hinjewadi'],
        isActive: true,
      }),
    ]);
    logger.info(`Seeded 3 cities: ${bengaluru.name}, ${delhi.name}, ${pune.name}`);

    // 3. Seed Colleges
    const [christUni, _pesUni, duNorth, _coep] = await Promise.all([
      College.create({
        name: 'Christ University',
        campus: 'Central Campus',
        cityId: bengaluru._id,
        location: { type: 'Point', coordinates: [77.6085, 12.9341] },
        address: 'Hosur Road, Bhavani Nagar, SG Palya, Bengaluru, Karnataka 560029',
        isActive: true,
      }),
      College.create({
        name: 'PES University',
        campus: 'RR Campus',
        cityId: bengaluru._id,
        location: { type: 'Point', coordinates: [77.5358, 12.9344] },
        address: '100 Feet Ring Road, BSK III Stage, Bengaluru, Karnataka 560085',
        isActive: true,
      }),
      College.create({
        name: 'University of Delhi',
        campus: 'North Campus',
        cityId: delhi._id,
        location: { type: 'Point', coordinates: [77.2115, 28.6904] },
        address: 'University Enclave, New Delhi, Delhi 110007',
        isActive: true,
      }),
      College.create({
        name: 'COEP Technological University',
        campus: 'Main Campus',
        cityId: pune._id,
        location: { type: 'Point', coordinates: [73.8567, 18.5284] },
        address: 'Wellesley Rd, Shivajinagar, Pune, Maharashtra 411005',
        isActive: true,
      }),
    ]);
    logger.info(`Seeded 4 universities & campuses`);

    // 4. Seed Student Profile
    await StudentProfile.create({
      userId: student._id,
      collegeId: christUni._id,
      collegeName: 'Christ University (Central Campus)',
      course: 'B.Tech Computer Science',
      graduationYear: 2027,
      budget: { minRent: 8000, maxRent: 18000 },
      lifestyle: {
        diet: DietaryPreference.VEGETARIAN,
        sleepSchedule: SleepSchedule.NIGHT_OWL,
        cleanliness: CleanlinessStandard.STRICT,
        smoking: false,
        drinking: false,
      },
      verificationStatus: VerificationStatus.VERIFIED,
    });
    logger.info('Seeded student relocation profile for Aryan Sharma');

    // 5. Seed Accommodations
    const accommodations = await Promise.all([
      AccommodationListing.create({
        ownerId: owner._id,
        title: 'The Lumina Pavilion — Boutique Co-Living (Opposite Campus Gate 2)',
        description:
          'Ultra-modern scholar residence directly opposite Christ Gate 2. Features soundproof private study pods, 300 Mbps fiber WiFi, biometric corridor security, and 3-time chef-prepared buffet meals.',
        type: AccommodationType.PG,
        targetGender: TargetGender.CO_ED,
        cityId: bengaluru._id,
        nearestCollegeId: christUni._id,
        locality: 'Koramangala 4th Block',
        address: '88, 7th Cross, Koramangala 4th Block, Bengaluru',
        location: { type: 'Point', coordinates: [77.6245, 12.9352] },
        pricing: {
          singleOccupancyPrice: 16500,
          doubleOccupancyPrice: 11000,
          tripleOccupancyPrice: 8500,
          securityDeposit: 15000,
          noticePeriodDays: 30,
          electricityChargesExtra: false,
        },
        amenities: [
          Amenity.WIFI,
          Amenity.POWER_BACKUP,
          Amenity.FOOD_INCLUDED,
          Amenity.AC,
          Amenity.LAUNDRY,
          Amenity.WATER_PURIFIER,
          Amenity.CCTV,
          Amenity.ROOM_CLEANING,
        ],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
            isVerified: true,
            caption: 'Furnished double sharing room with study desk',
          },
        ],
        isVerified: true,
        averageRating: 4.8,
        reviewCount: 32,
        isActive: true,
      }),
      AccommodationListing.create({
        ownerId: owner._id,
        title: 'Aura Lofts & Atelier — Designer Scholar Suites (5 Min to Christ Gate 1)',
        description:
          'Executive student suites with attached private balconies, ergonomic Herman Miller study desks, 100 Mbps fiber LAN, power backup, and hygienic home-style North/South food.',
        type: AccommodationType.PG,
        targetGender: TargetGender.BOYS,
        cityId: bengaluru._id,
        nearestCollegeId: christUni._id,
        locality: 'SG Palya / Hosur Road',
        address: '14, Bhavani Nagar, SG Palya, Bengaluru',
        location: { type: 'Point', coordinates: [77.6085, 12.9341] },
        pricing: {
          singleOccupancyPrice: 14000,
          doubleOccupancyPrice: 9500,
          tripleOccupancyPrice: 7500,
          securityDeposit: 10000,
          noticePeriodDays: 30,
          electricityChargesExtra: false,
        },
        amenities: [
          Amenity.WIFI,
          Amenity.POWER_BACKUP,
          Amenity.FOOD_INCLUDED,
          Amenity.LAUNDRY,
          Amenity.WATER_PURIFIER,
          Amenity.CCTV,
        ],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80',
            isVerified: true,
            caption: 'Spacious balcony view room',
          },
        ],
        isVerified: true,
        averageRating: 4.6,
        reviewCount: 19,
        isActive: true,
      }),
      AccommodationListing.create({
        ownerId: owner._id,
        title: 'The Cambridge Guild Manor — Girls Luxury Sanctuary',
        description:
          'Exclusive, highly secure residence for female scholars. 24/7 female warden on premise, biometric gate curfew, rooftop stargazing and reading deck, and pure organic kitchen mess.',
        type: AccommodationType.PG,
        targetGender: TargetGender.GIRLS,
        cityId: bengaluru._id,
        nearestCollegeId: christUni._id,
        locality: 'HSR Layout Sector 1',
        address: '210, 19th Main, HSR Layout Sector 1, Bengaluru',
        location: { type: 'Point', coordinates: [77.6412, 12.9121] },
        pricing: {
          singleOccupancyPrice: 18000,
          doubleOccupancyPrice: 12500,
          tripleOccupancyPrice: 9800,
          securityDeposit: 15000,
          noticePeriodDays: 30,
          electricityChargesExtra: false,
        },
        amenities: [
          Amenity.WIFI,
          Amenity.POWER_BACKUP,
          Amenity.FOOD_INCLUDED,
          Amenity.AC,
          Amenity.LAUNDRY,
          Amenity.WATER_PURIFIER,
          Amenity.CCTV,
        ],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
            isVerified: true,
            caption: 'Air-conditioned deluxe room',
          },
        ],
        isVerified: true,
        averageRating: 4.9,
        reviewCount: 45,
        isActive: true,
      }),
      AccommodationListing.create({
        ownerId: owner._id,
        title: 'Scholar House - North Campus Co-Living',
        description:
          'Situated right in Kamla Nagar, 7 minutes walk to Hansraj & SRCC. Soundproof study nooks, vegetarian pure kitchen, and high-speed WiFi.',
        type: AccommodationType.HOSTEL,
        targetGender: TargetGender.CO_ED,
        cityId: delhi._id,
        nearestCollegeId: duNorth._id,
        locality: 'Kamla Nagar',
        address: '42, Bungalow Road, Kamla Nagar, New Delhi',
        location: { type: 'Point', coordinates: [77.2085, 28.6812] },
        pricing: {
          singleOccupancyPrice: 15500,
          doubleOccupancyPrice: 10500,
          tripleOccupancyPrice: 8000,
          securityDeposit: 12000,
          noticePeriodDays: 30,
          electricityChargesExtra: true,
        },
        amenities: [
          Amenity.WIFI,
          Amenity.POWER_BACKUP,
          Amenity.FOOD_INCLUDED,
          Amenity.AC,
          Amenity.WATER_PURIFIER,
          Amenity.CCTV,
        ],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef3?auto=format&fit=crop&w=800&q=80',
            isVerified: true,
            caption: 'Study desk and cozy bedding',
          },
        ],
        isVerified: true,
        averageRating: 4.7,
        reviewCount: 28,
        isActive: true,
      }),
    ]);
    logger.info(`Seeded ${accommodations.length} verified accommodation listings`);

    // 6. Seed Daily Student Services
    const services = await Promise.all([
      ServiceListing.create({
        providerId: owner._id,
        name: 'Annapurna Royal Thali & Student Mess',
        description:
          'Hygienic pure-veg North & South Indian scholar meal plans. Fresh phulkas, seasonal sabzi, dal tadka, aromatic jeera rice & buttermilk delivered twice daily in insulated thermal carriers.',
        category: ServiceCategory.TIFFIN_MEALS,
        cityId: bengaluru._id,
        location: { type: 'Point', coordinates: [77.6245, 12.9352] },
        address: 'Shop 4, Near Jyoti Nivas College Road, Koramangala, Bengaluru',
        contactNumber: '+91 98450 12345',
        startingPrice: 80,
        deliveryAvailable: true,
        hygieneRating: 5,
        isVerified: true,
        isActive: true,
      }),
      ServiceListing.create({
        providerId: owner._id,
        name: 'EcoPress Student Valet Laundry',
        description:
          'Smart student laundry pickup with 24-hour guaranteed turnaround. Weight-based wash, steam press, and hygienic fold with hypoallergenic anti-bacterial detergent.',
        category: ServiceCategory.LAUNDRY,
        cityId: bengaluru._id,
        location: { type: 'Point', coordinates: [77.6085, 12.9341] },
        address: '12, 1st Main, Tavarekere Main Rd, SG Palya, Bengaluru',
        contactNumber: '+91 98451 98765',
        startingPrice: 59,
        deliveryAvailable: true,
        hygieneRating: 5,
        isVerified: true,
        isActive: true,
      }),
      ServiceListing.create({
        providerId: owner._id,
        name: 'Himalayan AquaPure 20L Certified Mineral Water',
        description:
          'Scheduled weekly delivery of sanitized 20-Litre ISI-certified drinking water cans directly to hostel rooms and PG floors without staircase surcharges.',
        category: ServiceCategory.WATER_CAN,
        cityId: bengaluru._id,
        location: { type: 'Point', coordinates: [77.6412, 12.9121] },
        address: 'Near Agara Lake Junction, HSR Sector 1, Bengaluru',
        contactNumber: '+91 98452 45678',
        startingPrice: 40,
        deliveryAvailable: true,
        isVerified: true,
        isActive: true,
      }),
      ServiceListing.create({
        providerId: owner._id,
        name: 'CampusCare 24/7 Night Pharmacy & First Aid',
        description:
          'Night pharmacy delivering ORS, fever relief, band-aids, prescribed medicines, and personal hygiene essentials directly to hostel gates after hours.',
        category: ServiceCategory.PHARMACY,
        cityId: bengaluru._id,
        location: { type: 'Point', coordinates: [77.6085, 12.9341] },
        address: 'Opposite Pillar 45, Hosur Main Rd, Bengaluru',
        contactNumber: '+91 98453 67890',
        startingPrice: 25,
        deliveryAvailable: true,
        isVerified: true,
        isActive: true,
      }),
      ServiceListing.create({
        providerId: owner._id,
        name: 'Scholar Xerox, Spiral Binding & Plotter Prints',
        description:
          'High-speed B/W print (₹1/page), color project reports, thesis hard-binding, and engineering blueprint plotting. Send PDFs via WhatsApp for queue-less pickup.',
        category: ServiceCategory.STATIONERY_PRINTING,
        cityId: bengaluru._id,
        location: { type: 'Point', coordinates: [77.6245, 12.9352] },
        address: '3, College Cross, Near Forum Mall, Koramangala 8th Block, Bengaluru',
        contactNumber: '+91 98454 11223',
        startingPrice: 1,
        deliveryAvailable: false,
        isVerified: true,
        isActive: true,
      }),
    ]);
    logger.info(`Seeded ${services.length} verified daily student services`);

    // 7. Seed Transit Guidance Routes
    const transitRoutes = await Promise.all([
      TransportRoute.create({
        cityId: bengaluru._id,
        collegeId: christUni._id,
        originLocality: 'Koramangala 4th Block',
        destinationCampus: 'Christ University (Central Campus)',
        transitModes: [TransitMode.BUS, TransitMode.WALKING],
        routeDetails: {
          busRouteNumbers: ['342F', '340', 'G-3'],
          estimatedMinutes: 15,
          approximateFareInr: 15,
          lastMileGuidance: 'Board at Koramangala BDA Complex, de-board at SG Palya Gate 1.',
          nightTravelSafetyRating: 5,
          safetyTips: ['Well lit road until 11:30 PM', 'Bus frequency every 8 mins'],
        },
        isActive: true,
      }),
      TransportRoute.create({
        cityId: bengaluru._id,
        collegeId: christUni._id,
        originLocality: 'BTM Layout 2nd Stage',
        destinationCampus: 'Christ University (Central Campus)',
        transitModes: [TransitMode.AUTO, TransitMode.BUS],
        routeDetails: {
          busRouteNumbers: ['201', '343'],
          estimatedMinutes: 12,
          approximateFareInr: 30,
          lastMileGuidance: 'Shared auto from Udupi Garden signal directly to Diary Circle underpass.',
          nightTravelSafetyRating: 4,
          safetyTips: ['Agree on standard ₹30 shared rate before boarding'],
        },
        isActive: true,
      }),
      TransportRoute.create({
        cityId: delhi._id,
        collegeId: duNorth._id,
        originLocality: 'GTB Nagar',
        destinationCampus: 'University of Delhi (North Campus)',
        transitModes: [TransitMode.METRO, TransitMode.E_RICKSHAW],
        routeDetails: {
          metroLine: 'Yellow Line',
          nearestStation: 'Vishwavidyalaya Metro Station',
          busRouteNumbers: [],
          estimatedMinutes: 10,
          approximateFareInr: 10,
          lastMileGuidance: 'Take ₹10 e-rickshaw from Gate 3 of Vishwavidyalaya Metro Station.',
          nightTravelSafetyRating: 5,
          safetyTips: ['Heavy student crowd, safe until midnight'],
        },
        isActive: true,
      }),
    ]);
    logger.info(`Seeded ${transitRoutes.length} student commute & transit guidance routes`);

    logger.info('Database Seeding Complete! UrbanMate is primed for production-grade testing.');
  } catch (error) {
    logger.error({ error }, 'Database seeding failed');
    throw error;
  } finally {
    await disconnectDatabase();
  }
}

// Allow CLI invocation: npx tsx src/scripts/seed.ts
if (import.meta.url === `file://${process.argv[1]}`) {
  runSeeder()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
