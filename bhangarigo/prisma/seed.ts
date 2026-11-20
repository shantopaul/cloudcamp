import { PrismaClient, Role, RateStatus, PickupStatus, DispatchStatus } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting BhangariGo database seed...");

  // Clean existing data in reverse order of foreign keys
  await prisma.rating.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.pickupItem.deleteMany();
  await prisma.pickupPhoto.deleteMany();
  await prisma.buildingMember.deleteMany();
  await prisma.pickupRequest.deleteMany();
  await prisma.buildingGroup.deleteMany();
  await prisma.dispatch.deleteMany();
  await prisma.collector.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.address.deleteMany();
  await prisma.rateAuditLog.deleteMany();
  await prisma.rateVersionItem.deleteMany();
  await prisma.rateVersion.deleteMany();
  await prisma.scrapCategory.deleteMany();
  await prisma.zone.deleteMany();
  await prisma.user.deleteMany();
  await prisma.impactSummary.deleteMany();

  // 1. Load price sources & config
  const priceSourcesRaw = fs.readFileSync(path.join(process.cwd(), "data", "price_sources.json"), "utf8");
  const priceSources = JSON.parse(priceSourcesRaw);

  const configRaw = fs.readFileSync(path.join(process.cwd(), "data", "config.json"), "utf8");
  const config = JSON.parse(configRaw);

  // 2. Seed Scrap Categories (Recyclable)
  const categoryRecords: Record<string, string> = {};
  for (let i = 0; i < priceSources.categories.length; i++) {
    const cat = priceSources.categories[i];
    const co2e = priceSources.co2e_factors?.factors_kg_co2e_per_kg?.[cat.id] ?? 1.5;

    const record = await prisma.scrapCategory.create({
      data: {
        slug: cat.id,
        nameEn: cat.name_en,
        nameBn: cat.name_bn,
        icon: cat.icon,
        unit: cat.unit,
        isHazardous: false,
        active: true,
        sortOrder: i + 1,
        referenceMinRate: cat.reference_min_taka_per_kg,
        referenceMaxRate: cat.reference_max_taka_per_kg,
        co2ePerKg: co2e,
      },
    });
    categoryRecords[cat.id] = record.id;
  }

  // Seed Hazardous Categories (Not accepted in standard rate table)
  for (let i = 0; i < priceSources.hazardous_categories.length; i++) {
    const haz = priceSources.hazardous_categories[i];
    await prisma.scrapCategory.create({
      data: {
        slug: haz.id,
        nameEn: haz.name_en,
        nameBn: haz.name_bn,
        icon: haz.icon,
        unit: "piece",
        isHazardous: true,
        active: false,
        sortOrder: 100 + i,
      },
    });
  }

  // 3. Seed Rate Versions
  // Version 1: Published
  const rateV1 = await prisma.rateVersion.create({
    data: {
      version: 1,
      status: RateStatus.PUBLISHED,
      createdBy: "Anisur Rahman (Admin)",
      publishedAt: new Date(Date.now() - 7 * 86400000), // 7 days ago
      reason: "Seeded from market reference research (Dhaka 2024-2025)",
    },
  });

  // Items for Version 1
  for (const cat of priceSources.categories) {
    const baseRate = cat.seeded_rate_taka_per_kg;
    const catId = categoryRecords[cat.id];
    if (catId) {
      await prisma.rateVersionItem.create({
        data: {
          rateVersionId: rateV1.id,
          categoryId: catId,
          gradeA: Math.round(baseRate * 1.0 * 10) / 10,
          gradeB: Math.round(baseRate * 0.85 * 10) / 10,
          gradeC: Math.round(baseRate * 0.65 * 10) / 10,
        },
      });
    }
  }

  // Version 2: Draft proposal with slightly adjusted newspaper and PET rate
  const rateV2 = await prisma.rateVersion.create({
    data: {
      version: 2,
      status: RateStatus.DRAFT,
      createdBy: "Anisur Rahman (Admin)",
      reason: "Proposed Q1 incentive rate for PET bottles and Newsprint",
    },
  });

  for (const cat of priceSources.categories) {
    let baseRate = cat.seeded_rate_taka_per_kg;
    if (cat.id === "plastic_pet") baseRate = 28; // draft increase
    if (cat.id === "newspaper") baseRate = 32;

    const catId = categoryRecords[cat.id];
    if (catId) {
      await prisma.rateVersionItem.create({
        data: {
          rateVersionId: rateV2.id,
          categoryId: catId,
          gradeA: Math.round(baseRate * 1.0 * 10) / 10,
          gradeB: Math.round(baseRate * 0.85 * 10) / 10,
          gradeC: Math.round(baseRate * 0.65 * 10) / 10,
        },
      });
    }
  }

  // Rate Audit Log for Demo History
  await prisma.rateAuditLog.create({
    data: {
      rateVersionId: rateV1.id,
      categorySlug: "newspaper",
      grade: "A",
      oldValue: null,
      newValue: 30.0,
      changedBy: "Anisur Rahman (Admin)",
      reason: "Initial published rate seeded from market reference (BanglaBin/Bhangari.com)",
      createdAt: new Date(Date.now() - 7 * 86400000),
    },
  });
  await prisma.rateAuditLog.create({
    data: {
      rateVersionId: rateV1.id,
      categorySlug: "plastic_pet",
      grade: "A",
      oldValue: null,
      newValue: 25.0,
      changedBy: "Anisur Rahman (Admin)",
      reason: "Initial published rate seeded from market reference",
      createdAt: new Date(Date.now() - 7 * 86400000),
    },
  });

  // 4. Seed Zones
  const zoneDhanmondi = await prisma.zone.create({
    data: {
      nameEn: "Dhanmondi & Lalmatia (DEMO)",
      nameBn: "ধানমন্ডি ও লালমাটিয়া (ডেমো)",
      minStops: 3,
      minKg: 50,
      lat: 23.7465,
      lng: 90.3760,
      radius: 3.5,
    },
  });

  const zoneMirpur = await prisma.zone.create({
    data: {
      nameEn: "Mirpur & Pallabi (DEMO)",
      nameBn: "মিরপুর ও পল্লবী (ডেমো)",
      minStops: 3,
      minKg: 50,
      lat: 23.8041,
      lng: 90.3667,
      radius: 4.0,
    },
  });

  const zoneUttara = await prisma.zone.create({
    data: {
      nameEn: "Uttara Sector 1-14 (DEMO)",
      nameBn: "উত্তরা ১-১৪ নম্বর সেক্টর (ডেমো)",
      minStops: 3,
      minKg: 50,
      lat: 23.8759,
      lng: 90.3795,
      radius: 4.5,
    },
  });

  // 5. Seed Vehicles (Marked as DEMO DATA placeholder capacities)
  const vRickshaw = await prisma.vehicle.create({
    data: {
      typeId: "rickshaw_van",
      plateNumber: "DHAKA-VAN-1042",
      nameEn: "Eco Rickshaw Van #1 (DEMO)",
      nameBn: "ইকো রিকশা ভ্যান ১ (ডেমো)",
      capacityKg: 150,
      maxStops: 8,
      icon: "🛺",
      active: true,
    },
  });

  const vPickup = await prisma.vehicle.create({
    data: {
      typeId: "small_pickup",
      plateNumber: "DHAKA-METRO-MA-5541",
      nameEn: "Green Small Pickup (DEMO)",
      nameBn: "গ্রিন ছোট পিকআপ (ডেমো)",
      capacityKg: 500,
      maxStops: 15,
      icon: "🚛",
      active: true,
    },
  });

  const vCovered = await prisma.vehicle.create({
    data: {
      typeId: "covered_van",
      plateNumber: "DHAKA-METRO-CHA-8812",
      nameEn: "Circular Heavy Van (DEMO)",
      nameBn: "সার্কুলার কাভার্ড ভ্যান (ডেমো)",
      capacityKg: 1500,
      maxStops: 25,
      icon: "🚚",
      active: true,
    },
  });

  // 6. Seed Admin User
  const adminUser = await prisma.user.create({
    data: {
      phone: "01800000000",
      name: "Anisur Rahman (Admin)",
      role: Role.ADMIN,
      lang: "bn",
      avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    },
  });

  // 7. Seed Field Collectors
  const collectorUser1 = await prisma.user.create({
    data: {
      phone: "01711000001",
      name: "Karim Mia (করিম মিয়া)",
      role: Role.COLLECTOR,
      lang: "bn",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    },
  });
  const col1 = await prisma.collector.create({
    data: {
      userId: collectorUser1.id,
      companyIdNumber: "BG-COL-001",
      uniformCode: "BG-UNI-001",
      uniformColor: "emerald",
      uniformIssued: true,
      photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
      verified: true,
      active: true,
      ratingAvg: 4.8,
      ratingCount: 38,
      totalPickups: 124,
      vehicleId: vRickshaw.id,
    },
  });

  const collectorUser2 = await prisma.user.create({
    data: {
      phone: "01711000002",
      name: "Rafiqul Islam (রফিকুল ইসলাম)",
      role: Role.COLLECTOR,
      lang: "bn",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    },
  });
  const col2 = await prisma.collector.create({
    data: {
      userId: collectorUser2.id,
      companyIdNumber: "BG-COL-002",
      uniformCode: "BG-UNI-002",
      uniformColor: "teal",
      uniformIssued: true,
      photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
      verified: true,
      active: true,
      ratingAvg: 4.9,
      ratingCount: 65,
      totalPickups: 215,
      vehicleId: vPickup.id,
    },
  });

  // 8. Seed Households & Addresses
  const hh1 = await prisma.user.create({
    data: {
      phone: "01911000001",
      name: "Sadia Begum (সাদিয়া বেগম)",
      role: Role.HOUSEHOLD,
      lang: "bn",
      avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    },
  });
  const addr1 = await prisma.address.create({
    data: {
      userId: hh1.id,
      label: "বাসা (Home)",
      address: "House 42, Road 9/A, Dhanmondi, Dhaka",
      lat: 23.7485,
      lng: 90.3752,
      zoneId: zoneDhanmondi.id,
      isDefault: true,
    },
  });

  const hh2 = await prisma.user.create({
    data: {
      phone: "01911000002",
      name: "Tanvir Ahmed (তানভীর আহমেদ)",
      role: Role.HOUSEHOLD,
      lang: "bn",
    },
  });
  const addr2 = await prisma.address.create({
    data: {
      userId: hh2.id,
      label: "বাসা (Home)",
      address: "Block C, Road 4, Section 10, Mirpur, Dhaka",
      lat: 23.8055,
      lng: 90.3682,
      zoneId: zoneMirpur.id,
      isDefault: true,
    },
  });

  const hh3 = await prisma.user.create({
    data: {
      phone: "01911000003",
      name: "Nusrat Jahan (নুসরাত জাহান)",
      role: Role.HOUSEHOLD,
      lang: "bn",
    },
  });
  const addr3 = await prisma.address.create({
    data: {
      userId: hh3.id,
      label: "বাসা (Home)",
      address: "Sector 11, Road 18, Uttara, Dhaka",
      lat: 23.8765,
      lng: 90.3812,
      zoneId: zoneUttara.id,
      isDefault: true,
    },
  });

  const hh4 = await prisma.user.create({
    data: {
      phone: "01911000004",
      name: "Farhana Akter (ফারহানা আক্তার)",
      role: Role.HOUSEHOLD,
      lang: "bn",
    },
  });
  const addr4 = await prisma.address.create({
    data: {
      userId: hh4.id,
      label: "বাসা (Home)",
      address: "Road 4, Lalmatia, Dhaka",
      lat: 23.7541,
      lng: 90.3711,
      zoneId: zoneDhanmondi.id,
      isDefault: true,
    },
  });

  const hh5 = await prisma.user.create({
    data: {
      phone: "01911000005",
      name: "Mahbubur Rahman (মাহবুবুর রহমান)",
      role: Role.HOUSEHOLD,
      lang: "bn",
    },
  });
  const addr5 = await prisma.address.create({
    data: {
      userId: hh5.id,
      label: "বাসা (Home)",
      address: "Road 15, Dhanmondi, Dhaka",
      lat: 23.7512,
      lng: 90.3789,
      zoneId: zoneDhanmondi.id,
      isDefault: true,
    },
  });

  // 9. Seed Building Group
  const building = await prisma.buildingGroup.create({
    data: {
      nameEn: "Green Heights Apartments (DEMO)",
      nameBn: "গ্রিন হাইটস অ্যাপার্টমেন্ট (ডেমো)",
      joinCode: "GH-DH-24",
      flatsCount: 24,
      monthlyPickupDay: 15,
      lat: 23.7492,
      lng: 90.3745,
      address: "Plot 18, Road 8/A, Dhanmondi, Dhaka",
    },
  });

  await prisma.buildingMember.create({
    data: {
      buildingGroupId: building.id,
      userId: hh1.id,
      flatNumber: "4-B",
      isCoordinator: true,
    },
  });
  await prisma.buildingMember.create({
    data: {
      buildingGroupId: building.id,
      userId: hh4.id,
      flatNumber: "2-A",
      isCoordinator: false,
    },
  });

  // 10. Seed Pickup Requests across different states

  // Booking 1: PAID & COMPLETED (with digital receipt and locked rate v1)
  const req1 = await prisma.pickupRequest.create({
    data: {
      userId: hh1.id,
      status: PickupStatus.PAID,
      addressText: addr1.address,
      lat: addr1.lat,
      lng: addr1.lng,
      zoneId: zoneDhanmondi.id,
      slotDate: new Date(Date.now() - 86400000), // yesterday
      slotId: "morning",
      estimatedKg: 18.0,
      estimatedAmount: 510.0,
      finalAmount: 585.5,
      rateVersionId: rateV1.id,
      collectorId: col1.id,
      verificationCode: "482915",
      codeVerified: true,
      confirmedAt: new Date(Date.now() - 2 * 86400000),
      collectedAt: new Date(Date.now() - 86400000 + 3600000),
      paidAt: new Date(Date.now() - 86400000 + 4000000),
    },
  });

  // Items for Booking 1
  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req1.id,
      categoryId: categoryRecords["newspaper"],
      qualityGrade: "A",
      sizeBand: "one_sack",
      estimatedKg: 10.0,
      finalKg: 11.5,
      estimatedRate: 30.0,
      finalRate: 30.0,
      finalAmount: 345.0,
      isDonation: false,
    },
  });
  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req1.id,
      categoryId: categoryRecords["plastic_pet"],
      qualityGrade: "B",
      sizeBand: "half_sack",
      estimatedKg: 5.0,
      finalKg: 5.2,
      estimatedRate: 21.25,
      finalRate: 21.25,
      finalAmount: 110.5,
      isDonation: false,
    },
  });
  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req1.id,
      categoryId: categoryRecords["notebooks"],
      qualityGrade: "A",
      sizeBand: "small_bag",
      estimatedKg: 3.0,
      finalKg: 3.0,
      estimatedRate: 18.0,
      finalRate: 18.0,
      finalAmount: 0.0, // Donated!
      isDonation: true,
      donationUsable: true,
    },
  });
  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req1.id,
      categoryId: categoryRecords["iron_steel"],
      qualityGrade: "B",
      sizeBand: "small_bag",
      estimatedKg: 2.0,
      finalKg: 4.0,
      estimatedRate: 32.3,
      finalRate: 32.3,
      finalAmount: 130.0,
      isDonation: false,
    },
  });

  // Rating for Booking 1
  await prisma.rating.create({
    data: {
      pickupRequestId: req1.id,
      raterId: hh1.id,
      collectorId: col1.id,
      score: 5,
      comment: "করিম ভাই ডিজিটাল স্কেল দিয়ে একদম সঠিক ওজন মেপেছেন। চমৎকার ব্যবহার!",
    },
  });

  // Booking 2: CONFIRMED – Assigned to Karim Mia for Today Morning
  const todayMorning = new Date();
  todayMorning.setHours(9, 0, 0, 0);

  const req2 = await prisma.pickupRequest.create({
    data: {
      userId: hh4.id,
      status: PickupStatus.CONFIRMED,
      addressText: addr4.address,
      lat: addr4.lat,
      lng: addr4.lng,
      zoneId: zoneDhanmondi.id,
      slotDate: todayMorning,
      slotId: "morning",
      estimatedKg: 15.0,
      estimatedAmount: 390.0,
      rateVersionId: rateV1.id,
      collectorId: col1.id,
      verificationCode: "719342",
      codeVerified: false,
      confirmedAt: new Date(Date.now() - 12 * 3600000),
    },
  });

  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req2.id,
      categoryId: categoryRecords["cardboard"],
      qualityGrade: "B",
      sizeBand: "one_sack",
      estimatedKg: 10.0,
      estimatedRate: 8.5,
      isDonation: false,
    },
  });
  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req2.id,
      categoryId: categoryRecords["plastic_pet"],
      qualityGrade: "A",
      sizeBand: "half_sack",
      estimatedKg: 5.0,
      estimatedRate: 25.0,
      isDonation: false,
    },
  });

  // Booking 3: CONFIRMED – Assigned to Karim Mia for Today Morning (Stop 2)
  const req3 = await prisma.pickupRequest.create({
    data: {
      userId: hh5.id,
      status: PickupStatus.CONFIRMED,
      addressText: addr5.address,
      lat: addr5.lat,
      lng: addr5.lng,
      zoneId: zoneDhanmondi.id,
      slotDate: todayMorning,
      slotId: "morning",
      estimatedKg: 22.0,
      estimatedAmount: 640.0,
      rateVersionId: rateV1.id,
      collectorId: col1.id,
      verificationCode: "381650",
      codeVerified: false,
      confirmedAt: new Date(Date.now() - 10 * 3600000),
    },
  });

  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req3.id,
      categoryId: categoryRecords["newspaper"],
      qualityGrade: "B",
      sizeBand: "one_sack",
      estimatedKg: 12.0,
      estimatedRate: 25.5,
      isDonation: false,
    },
  });
  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req3.id,
      categoryId: categoryRecords["iron_steel"],
      qualityGrade: "A",
      sizeBand: "half_sack",
      estimatedKg: 10.0,
      estimatedRate: 38.0,
      isDonation: false,
    },
  });

  // Booking 4: WAITING_NEIGHBORS in Mirpur (2 of 3 booked)
  const tomorrowMidday = new Date(Date.now() + 86400000);
  tomorrowMidday.setHours(11, 0, 0, 0);

  const req4 = await prisma.pickupRequest.create({
    data: {
      userId: hh2.id,
      status: PickupStatus.WAITING_NEIGHBORS,
      addressText: addr2.address,
      lat: addr2.lat,
      lng: addr2.lng,
      zoneId: zoneMirpur.id,
      slotDate: tomorrowMidday,
      slotId: "midday",
      estimatedKg: 18.0,
      estimatedAmount: 420.0,
      rateVersionId: rateV1.id,
      verificationCode: "925184",
    },
  });
  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req4.id,
      categoryId: categoryRecords["newspaper"],
      qualityGrade: "A",
      sizeBand: "one_sack",
      estimatedKg: 10.0,
      estimatedRate: 30.0,
      isDonation: false,
    },
  });
  await prisma.pickupItem.create({
    data: {
      pickupRequestId: req4.id,
      categoryId: categoryRecords["plastic_hard"],
      qualityGrade: "B",
      sizeBand: "half_sack",
      estimatedKg: 8.0,
      estimatedRate: 12.75,
      isDonation: false,
    },
  });

  // Booking 5: WAITING_NEIGHBORS in Uttara
  const req5 = await prisma.pickupRequest.create({
    data: {
      userId: hh3.id,
      status: PickupStatus.WAITING_NEIGHBORS,
      addressText: addr3.address,
      lat: addr3.lat,
      lng: addr3.lng,
      zoneId: zoneUttara.id,
      slotDate: tomorrowMidday,
      slotId: "midday",
      estimatedKg: 12.0,
      estimatedAmount: 310.0,
      rateVersionId: rateV1.id,
      verificationCode: "614920",
    },
  });

  // 11. Seed Today's Dispatch for Karim Mia in Dhanmondi
  const dispatchToday = await prisma.dispatch.create({
    data: {
      zoneId: zoneDhanmondi.id,
      slotDate: todayMorning,
      slotId: "morning",
      vehicleId: vRickshaw.id,
      collectorId: col1.id,
      totalEstKg: 37.0,
      totalStops: 2,
      status: DispatchStatus.DISPATCHED,
      vehicleReason: "2টি স্টপ, আনুমানিক ৩৭ কেজি → ইকো রিকশা ভ্যান ১ (ধারণক্ষমতা: ১৫০ কেজি, সর্বোচ্চ ৮টি স্টপ)",
      routeJson: JSON.stringify([
        {
          stopNumber: 1,
          pickupId: req2.id,
          householdName: "Farhana Akter",
          phone: "01911000004",
          address: addr4.address,
          lat: addr4.lat,
          lng: addr4.lng,
          estimatedKg: 15.0,
          categories: ["cardboard", "plastic_pet"],
        },
        {
          stopNumber: 2,
          pickupId: req3.id,
          householdName: "Mahbubur Rahman",
          phone: "01911000005",
          address: addr5.address,
          lat: addr5.lat,
          lng: addr5.lng,
          estimatedKg: 22.0,
          categories: ["newspaper", "iron_steel"],
        },
      ]),
    },
  });

  await prisma.pickupRequest.update({
    where: { id: req2.id },
    data: { dispatchId: dispatchToday.id },
  });
  await prisma.pickupRequest.update({
    where: { id: req3.id },
    data: { dispatchId: dispatchToday.id },
  });

  // 12. Seed Aggregated Impact Summary
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await prisma.impactSummary.create({
    data: {
      date: today,
      totalKg: 1420.5,
      totalPickups: 94,
      totalHouseholds: 68,
      totalDonatedKg: 145.0,
      co2eSavedKg: 3845.2, // ~3.84 metric tons CO2e avoided
      categoryBreakdown: JSON.stringify({
        newspaper: 480.0,
        notebooks: 210.0,
        cardboard: 310.0,
        plastic_pet: 165.0,
        plastic_hard: 95.0,
        iron_steel: 110.0,
        aluminium: 35.5,
        glass: 15.0,
      }),
    },
  });

  console.log("✅ BhangariGo database seed completed successfully!");
  console.log(`- Categories: ${priceSources.categories.length} recyclable, ${priceSources.hazardous_categories.length} hazardous`);
  console.log(`- Rate Versions: 2 (1 published, 1 draft)`);
  console.log(`- Zones: 3 demo zones in Dhaka`);
  console.log(`- Vehicles: 3 types (Rickshaw Van, Small Pickup, Covered Van)`);
  console.log(`- Users: 1 Admin, 2 Collectors, 5 Households`);
  console.log(`- Bookings: 5 seeded requests (Paid, Confirmed, Waiting Neighbors)`);
  console.log(`- Dispatches: 1 active today with route`);
  console.log(`- Impact: 1,420.5 kg recycled, 3,845.2 kg CO2e saved`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
