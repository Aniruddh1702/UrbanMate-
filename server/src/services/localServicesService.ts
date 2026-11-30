import mongoose from 'mongoose';
import {
  CreateServiceListingInput,
  ServiceFilterQuery,
  ServiceListingDTO,
  ServiceCategory,
} from '@urbanmate/shared';
import {
  serviceRepository,
  ServiceRepository,
} from '../repositories/serviceRepository.js';
import { City } from '../models/City.js';
import { AppError } from '../utils/errors.js';
import { PaginatedResult } from '../repositories/accommodationRepository.js';

const IN_MEMORY_SERVICES: ServiceListingDTO[] = [
  // 1. MEAL PASSES & MESS (TIFFIN_MEALS) - 4 OPTIONS
  {
    id: 'srv_tiffin_1',
    providerId: 'prov_tiffin_1',
    name: 'Annapurna Royal Thali & Student Mess',
    description: 'Hygienic pure-veg North & South Indian scholar meal plans. Fresh hot phulkas, seasonal sabzi, dal tadka, jeera rice & chilled buttermilk delivered twice daily in thermal vacuum insulated boxes.',
    category: ServiceCategory.TIFFIN_MEALS,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6065, 12.9348] },
    startingPrice: 2800,
    contactNumber: '+919876501234',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    isActive: true,
    address: 'Near Christ Back Gate, SG Palya Main Road',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_tiffin_2',
    providerId: 'prov_tiffin_2',
    name: 'Mother’s Kitchen Homestyle Dabba Service',
    description: 'Light home-cooked meals prepared with minimal oil and zero artificial additives. Flexible pause-resume meal policy for students visiting hometown on weekends.',
    category: ServiceCategory.TIFFIN_MEALS,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6140, 12.9290] },
    startingPrice: 2600,
    contactNumber: '+919876501235',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    isActive: true,
    address: '4th Cross, Tavarekere Main Road',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_tiffin_3',
    providerId: 'prov_tiffin_3',
    name: 'Red Chillies Student Protein & Non-Veg Mess',
    description: 'High-protein diet boxes tailored for students and gym-goers. Includes tender chicken curries 4 days a week, boiled eggs, multigrain rotis, fresh sprouts, and salad bowls.',
    category: ServiceCategory.TIFFIN_MEALS,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6240, 12.9350] },
    startingPrice: 3400,
    contactNumber: '+919876501236',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    isActive: true,
    address: '1st Block Koramangala (Opposite Forum)',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_tiffin_4',
    providerId: 'prov_tiffin_4',
    name: 'Dakshin Swad Authentic South Indian Mess',
    description: 'Traditional Karnataka & Kerala student mess serving steaming hot parottas, unlimited Sambar, Rasam, Palya, curd, and special Kerala roasted chicken/fish on Wednesdays & Sundays.',
    category: ServiceCategory.TIFFIN_MEALS,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6072, 12.9340] },
    startingPrice: 2400,
    contactNumber: '+919876501237',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    isActive: true,
    address: 'Bhavani Nagar Main Road (Near Gate 1)',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // 2. ECO LAUNDRY & DRY CLEANING (LAUNDRY) - 4 OPTIONS
  {
    id: 'srv_laundry_1',
    providerId: 'prov_laundry_1',
    name: 'EcoPress Student Valet Laundry & Dry Cleaners',
    description: 'Smart student laundry pickup with 24-hour guaranteed turnaround. Weight-based wash, steam press, and hygienic fold with hypoallergenic anti-bacterial detergent.',
    category: ServiceCategory.LAUNDRY,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6142, 12.9292] },
    startingPrice: 65,
    contactNumber: '+919876505678',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    isActive: true,
    address: '1st Cross, Tavarekere Main Road',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_laundry_2',
    providerId: 'prov_laundry_2',
    name: 'SpinXpress SuperFast 6-Hour Wash & Fold',
    description: 'Emergency same-day express wash and tumble dry for presentations and weekend laundry crises. Sanitized German drum washers with automated SMS tracking.',
    category: ServiceCategory.LAUNDRY,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6060, 12.9344] },
    startingPrice: 85,
    contactNumber: '+919876505679',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    isActive: true,
    address: 'SG Palya Main Road (Near Gate 2)',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_laundry_3',
    providerId: 'prov_laundry_3',
    name: 'The Scholar White Shirt & Blazer Dry Cleaners',
    description: 'Formal wear specialists for college uniform shirts, lab coats, university blazers, suits, and curtains. German steam iron finish on hangers.',
    category: ServiceCategory.LAUNDRY,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6280, 12.9320] },
    startingPrice: 120,
    contactNumber: '+919876505680',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    isActive: true,
    address: '80 Feet Road, Koramangala 4th Block',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_laundry_4',
    providerId: 'prov_laundry_4',
    name: 'BudgetKip Monthly Student Laundry Bag',
    description: 'Subscription monthly wash plans for hostellers. Includes up to 30 kg per month with twice-a-week scheduled room door collection and return.',
    category: ServiceCategory.LAUNDRY,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6050, 12.9350] },
    startingPrice: 1200,
    contactNumber: '+919876505681',
    deliveryAvailable: true,
    hygieneRating: 4.6,
    isVerified: true,
    isActive: true,
    address: 'Christ Gate 1 Feeder Point, SG Palya',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // 3. AQUA SUPPLY (WATER_CAN) - 4 OPTIONS
  {
    id: 'srv_water_1',
    providerId: 'prov_water_1',
    name: 'Himalayan AquaPure 20L Certified Mineral Water',
    description: 'Scheduled weekly delivery of sanitized 20-Litre ISI-certified drinking water cans directly to hostel rooms and PG floors without staircase surcharges.',
    category: ServiceCategory.WATER_CAN,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6240, 12.9350] },
    startingPrice: 50,
    contactNumber: '+919876509988',
    deliveryAvailable: true,
    hygieneRating: 5.0,
    isVerified: true,
    isActive: true,
    address: 'Koramangala 8th Block Feeder',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_water_2',
    providerId: 'prov_water_2',
    name: 'Bisleri Direct Student Campus Hydration',
    description: 'Official 20-Litre tamper-proof sealed Bisleri mineral water cans delivered directly inside your room. Includes free manual tap dispenser for semester subscribers.',
    category: ServiceCategory.WATER_CAN,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6058, 12.9350] },
    startingPrice: 80,
    contactNumber: '+919876509989',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    isActive: true,
    address: 'SG Palya Depot, Near Christ Gate 1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_water_3',
    providerId: 'prov_water_3',
    name: 'Kinley RO Pure Double Filtered Cans',
    description: 'Reverse osmosis purified drinking water tested daily for optimal TDS (100–120 ppm). Fast 30-minute delivery via WhatsApp ping.',
    category: ServiceCategory.WATER_CAN,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6070, 12.9338] },
    startingPrice: 45,
    contactNumber: '+919876509990',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    isActive: true,
    address: 'Bhavani Nagar 3rd Cross',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_water_4',
    providerId: 'prov_water_4',
    name: 'Aquafina 20L Mineral Reserve & Electric Pump Service',
    description: 'Premium sanitized cans paired with rechargeable USB automatic electric drinking water pumps. Flexible alternate-day scheduled subscriptions.',
    category: ServiceCategory.WATER_CAN,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6150, 12.9285] },
    startingPrice: 75,
    contactNumber: '+919876509991',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    isActive: true,
    address: 'Tavarekere Bus Depot Enclave',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // 4. ROOM CLEANING & DEEP SANITATION (ROOM_CLEANING) - 4 OPTIONS
  {
    id: 'srv_clean_1',
    providerId: 'prov_clean_1',
    name: 'CampusClean Room Valet & Sanitation Hub',
    description: 'Weekly and fortnightly student room cleaning service. Includes floor scrubbing, dust removal, study desk vacuuming, and complete washroom chemical descaling.',
    category: ServiceCategory.ROOM_CLEANING,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6062, 12.9345] },
    startingPrice: 249,
    contactNumber: '+919876508811',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    isActive: true,
    address: 'SG Palya Hub (Near Gate 2)',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_clean_2',
    providerId: 'prov_clean_2',
    name: 'SparkleStay Bi-Weekly PG Cleaning Subscription',
    description: 'Regular scheduled cleaning twice a week for shared student flats and private rooms. Bed linen changing, balcony cleaning, and trash clearance.',
    category: ServiceCategory.ROOM_CLEANING,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6145, 12.9288] },
    startingPrice: 799,
    contactNumber: '+919876508812',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    isActive: true,
    address: 'Tavarekere 1st Main Road',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_clean_3',
    providerId: 'prov_clean_3',
    name: 'HostelCare Move-in & Move-out Deep Scrub',
    description: 'Comprehensive end-of-semester or fresher move-in deep cleaning. Eliminates stubborn stains, spider webs, mattress steam sanitization, and mirror polishing.',
    category: ServiceCategory.ROOM_CLEANING,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6245, 12.9352] },
    startingPrice: 599,
    contactNumber: '+919876508813',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    isActive: true,
    address: 'Koramangala 1st Block',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_clean_4',
    providerId: 'prov_clean_4',
    name: 'QuickMop Express 30-Min Room Tidy',
    description: 'Fast express surface dusting, sweeping, mopping with disinfectant, and bathroom cleaning before surprise parent visits or hostel inspections.',
    category: ServiceCategory.ROOM_CLEANING,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6075, 12.9348] },
    startingPrice: 149,
    contactNumber: '+919876508814',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    isActive: true,
    address: 'Bhavani Nagar Central Corridor',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // 5. CAMPUS APOTHECARY & PHARMACY (PHARMACY) - 4 OPTIONS
  {
    id: 'srv_pharm_1',
    providerId: 'prov_pharm_1',
    name: 'CampusCare 24/7 Night Apothecary & Health Kit',
    description: '24-Hour registered pharmacy stocked with scholar medical essentials, ORS hydration, fever relief, exam stress remedies, first aid supplies and express hostel gate drop.',
    category: ServiceCategory.PHARMACY,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6055, 12.9351] },
    startingPrice: 40,
    contactNumber: '+919876503322',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    isActive: true,
    address: 'Opposite Christ Gate 1, Hosur Main Road',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_pharm_2',
    providerId: 'prov_pharm_2',
    name: 'MedPlus Student Health & Wellness Hub',
    description: 'Licensed pharmacist with 20% flat discount on daily student medicines, cough syrups, pain sprays, band-aids, and female hygiene care.',
    category: ServiceCategory.PHARMACY,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6062, 12.9345] },
    startingPrice: 30,
    contactNumber: '+919876503323',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    isActive: true,
    address: 'SG Palya Main Road (Near Gate 2)',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_pharm_3',
    providerId: 'prov_pharm_3',
    name: 'Apollo Pharmacy Express Campus Wing',
    description: 'Authentic prescription medications, protein supplements, multi-vitamins, eye drops, and antiseptic ointments with 15-minute delivery to SG Palya hostels.',
    category: ServiceCategory.PHARMACY,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6020, 12.9360] },
    startingPrice: 50,
    contactNumber: '+919876503324',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    isActive: true,
    address: 'Dairy Circle Junction, Hosur Road',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_pharm_4',
    providerId: 'prov_pharm_4',
    name: 'Sanjeevani Ayurvedic & Herbal Student Care',
    description: 'Herbal immunity boosters, digestion churna, cough syrups, and natural sleep/stress relief teas for scholars during exam periods.',
    category: ServiceCategory.PHARMACY,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6148, 12.9295] },
    startingPrice: 60,
    contactNumber: '+919876503325',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    isActive: true,
    address: 'Tavarekere Main Road',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // 6. ACADEMIC PRINTS & BINDING (STATIONERY_PRINTING) - 4 OPTIONS
  {
    id: 'srv_print_1',
    providerId: 'prov_print_1',
    name: 'PlotterCraft Academic Binding & Print Lab',
    description: 'High-speed project report printing, dissertation spiral & leather hard-cover binding, and architectural blueprint plotting. Send PDFs via WhatsApp for zero-queue collection.',
    category: ServiceCategory.STATIONERY_PRINTING,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6075, 12.9348] },
    startingPrice: 2,
    contactNumber: '+919876507744',
    deliveryAvailable: false,
    hygieneRating: 4.8,
    isVerified: true,
    isActive: true,
    address: 'Bhavani Nagar, Behind Christ University',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_print_2',
    providerId: 'prov_print_2',
    name: 'XeroxPoint 24/7 Exam Night Photocopy & Notes Hub',
    description: 'Open until 3 AM during mid-semester and end-semester exams! Ready-printed question banks, course PPT notes, colored laser prints, and ID card laminations.',
    category: ServiceCategory.STATIONERY_PRINTING,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6062, 12.9345] },
    startingPrice: 1.5,
    contactNumber: '+919876507745',
    deliveryAvailable: false,
    hygieneRating: 4.9,
    isVerified: true,
    isActive: true,
    address: 'Directly Opposite Christ Gate 2',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_print_3',
    providerId: 'prov_print_3',
    name: 'PrintSprint Express Delivery to Hostel Gate',
    description: 'Upload assignments, lab records, and presentations through WhatsApp; get them printed, stapled or spiral bound, and delivered straight to Christ Gate 1/2.',
    category: ServiceCategory.STATIONERY_PRINTING,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6140, 12.9290] },
    startingPrice: 2,
    contactNumber: '+919876507746',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    isActive: true,
    address: 'Tavarekere Student Alley',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv_print_4',
    providerId: 'prov_print_4',
    name: 'Scholars Stationery & Engineering Supplies',
    description: 'Drafting sheets, T-squares, drafting pens, graph journals, lab record books, bluebooks, and scientific calculators with student discounts.',
    category: ServiceCategory.STATIONERY_PRINTING,
    cityId: 'bengaluru',
    location: { type: 'Point', coordinates: [77.6068, 12.9342] },
    startingPrice: 15,
    contactNumber: '+919876507747',
    deliveryAvailable: false,
    hygieneRating: 4.8,
    isVerified: true,
    isActive: true,
    address: 'SG Palya Main Market',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export class LocalServicesService {
  constructor(
    private readonly repo: ServiceRepository = serviceRepository
  ) {}

  async searchServices(
    filters: ServiceFilterQuery
  ): Promise<PaginatedResult<ServiceListingDTO>> {
    if (mongoose.connection.readyState === 1) {
      try {
        const result = await this.repo.find(filters);
        return {
          data: result.data.map((s) => this.repo.toDTO(s)),
          meta: result.meta,
        };
      } catch (err) {
        // Fall back to in-memory below
      }
    }

    // In-Memory Fallback
    let data = [...IN_MEMORY_SERVICES];

      if (filters.category) {
        data = data.filter((s) => s.category === filters.category);
      }

      return {
        data,
        meta: {
          page: 1,
          limit: data.length,
          total: data.length,
          totalPages: 1,
        },
      };
  }

  async getServiceById(id: string): Promise<ServiceListingDTO> {
    try {
      const service = await this.repo.findById(id);
      if (!service || !service.isActive) {
        throw AppError.notFound('Local service listing not found');
      }
      return this.repo.toDTO(service);
    } catch (err: any) {
      if (err instanceof AppError) throw err;
      const mem = IN_MEMORY_SERVICES.find((s) => s.id === id);
      if (!mem) throw AppError.notFound('Local service listing not found');
      return mem;
    }
  }

  async createService(
    providerId: string,
    input: CreateServiceListingInput
  ): Promise<ServiceListingDTO> {
    const cityExists = await City.exists({ _id: input.cityId, isActive: true });
    if (!cityExists) {
      throw AppError.badRequest('Referenced city does not exist or is inactive');
    }

    const service = await this.repo.create(providerId, input);
    return this.repo.toDTO(service);
  }

  async updateService(
    id: string,
    requesterId: string,
    input: Partial<CreateServiceListingInput>,
    isAdmin = false
  ): Promise<ServiceListingDTO> {
    const existing = await this.repo.findById(id);
    if (!existing || !existing.isActive) {
      throw AppError.notFound('Local service listing not found');
    }

    if (!isAdmin && existing.providerId.toString() !== requesterId) {
      throw AppError.forbidden('You do not have permission to update this service');
    }

    if (input.cityId) {
      const cityExists = await City.exists({ _id: input.cityId, isActive: true });
      if (!cityExists) {
        throw AppError.badRequest('Referenced city does not exist');
      }
    }

    const updated = await this.repo.update(id, input);
    if (!updated) {
      throw AppError.notFound('Local service listing not found');
    }

    return this.repo.toDTO(updated);
  }

  async deleteService(
    id: string,
    requesterId: string,
    isAdmin = false
  ): Promise<void> {
    const existing = await this.repo.findById(id);
    if (!existing || !existing.isActive) {
      throw AppError.notFound('Local service listing not found');
    }

    if (!isAdmin && existing.providerId.toString() !== requesterId) {
      throw AppError.forbidden('You do not have permission to delete this service');
    }

    await this.repo.delete(id);
  }
}

export const localServicesService = new LocalServicesService();
