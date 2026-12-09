import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import MembershipPlan from '../models/MembershipPlan.js';
import User from '../models/User.js';
import { connectDB } from '../config/db.js';

export const DEFAULT_PLANS = [
  {
    name: 'Monthly Plan',
    slug: 'monthly-plan',
    description: '1 Month full-access club membership for 30 days.',
    price: 999,
    durationDays: 30,
    features: [
      'Gym access for 30 days',
      'Standard equipment access',
      'Basic workout guidance',
    ],
    isPopular: false,
    badgeText: '',
    isActive: true,
    displayOrder: 1,
  },
  {
    name: 'Half-Yearly Plan',
    slug: 'half-yearly-plan',
    description: '6 Months performance membership with assessments and tracking for 180 days.',
    price: 4999,
    durationDays: 180,
    features: [
      'Gym access for 180 days',
      'Workout guidance',
      'Personal fitness assessment',
      'Progress tracking',
    ],
    isPopular: true,
    badgeText: 'MOST POPULAR',
    isActive: true,
    displayOrder: 2,
  },
  {
    name: 'Yearly Plan',
    slug: 'yearly-plan',
    description: '1 Year flagship membership with priority coaching support for 365 days.',
    price: 8999,
    durationDays: 365,
    features: [
      'Gym access for 365 days',
      'Workout guidance',
      'Fitness assessment',
      'Priority trainer support',
    ],
    isPopular: false,
    badgeText: 'BEST VALUE',
    isActive: true,
    displayOrder: 3,
  },
];

export async function seedDefaultPlansIfEmpty() {
  const count = await MembershipPlan.countDocuments();
  if (count === 0) {
    await MembershipPlan.insertMany(DEFAULT_PLANS);
    console.log('Seeded default FitZone membership plans (Monthly, Half-Yearly, Yearly).');
  }
}

async function runSeedCli() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });

  await connectDB();

  for (const planData of DEFAULT_PLANS) {
    await MembershipPlan.updateOne(
      { slug: planData.slug },
      { $setOnInsert: planData },
      { upsert: true }
    );
  }
  console.log('Membership plans verified/seeded.');

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: process.env.ADMIN_NAME || 'FitZone Admin',
        email: adminEmail,
        phone: process.env.ADMIN_PHONE || '+91 80 4123 9800',
        password: adminPassword,
        role: 'admin',
      });
      console.log(`Admin user created for ${adminEmail}.`);
    } else {
      console.log(`Admin user already exists for ${adminEmail}.`);
    }
  } else {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set; skipped admin user creation.');
  }

  await mongoose.connection.close();
}

const isCliRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCliRun) {
  runSeedCli()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}
