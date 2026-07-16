// ============================================================
// server/database/seedData.js
// Initial seed data script for development environment
// Run: npm run seed
// ============================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("../config/env");  // Load environment variables

const connectDB = require("../config/db");
const User = require("../models/User");
const Analytics = require("../models/Analytics");
const Notification = require("../models/Notification");

const seedUsers = [
  {
    name: "Admin User",
    email: "admin@smarttraffic.com",
    password: "Admin@1234",
    role: "admin",
    isActive: true
  },
  {
    name: "Demo User",
    email: "demo@smarttraffic.com",
    password: "Demo@1234",
    role: "user",
    isActive: true
  },
  {
    name: "Test Analyst",
    email: "analyst@smarttraffic.com",
    password: "Analyst@1234",
    role: "user",
    isActive: true
  }
];

// Generate 7 days of sample analytics
const generateAnalytics = () => {
  const data = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    data.push({
      date,
      totalPredictions: Math.floor(Math.random() * 200) + 50,
      totalDetections:  Math.floor(Math.random() * 100) + 20,
      totalRoutes:      Math.floor(Math.random() * 150) + 30,
      activeUsers:      Math.floor(Math.random() * 50)  + 10,
      newUsers:         Math.floor(Math.random() * 15),
      avgTrafficLevel:  parseFloat((Math.random() * 4).toFixed(2)),
      trafficDistribution: {
        freeFlow:  Math.floor(Math.random() * 40),
        light:     Math.floor(Math.random() * 60),
        moderate:  Math.floor(Math.random() * 70),
        heavy:     Math.floor(Math.random() * 40),
        severe:    Math.floor(Math.random() * 20)
      },
      totalVehiclesDetected: Math.floor(Math.random() * 500) + 100,
      topLocations: [
        { name: "Hyderabad, India",   lat: 17.385,  lng: 78.4867, count: 45 },
        { name: "Bangalore, India",   lat: 12.9716, lng: 77.5946, count: 38 },
        { name: "Mumbai, India",      lat: 19.076,  lng: 72.8777, count: 32 },
        { name: "Delhi, India",       lat: 28.7041, lng: 77.1025, count: 28 },
        { name: "Chennai, India",     lat: 13.0827, lng: 80.2707, count: 21 }
      ],
      hourlyBreakdown: Array.from({ length: 24 }, () =>
        Math.floor(Math.random() * 30)
      )
    });
  }
  return data;
};

const seed = async () => {
  try {
    await connectDB();
    console.log("🌱 Starting database seed...");

    // Clear existing data
    await User.deleteMany({});
    await Analytics.deleteMany({});
    await Notification.deleteMany({});
    console.log("🗑️  Cleared existing seed data.");

    // Create users (passwords are auto-hashed by pre-save hook)
    const createdUsers = await User.create(seedUsers);
    console.log(`✅ Created ${createdUsers.length} users.`);

    // Create analytics
    const analyticsData = generateAnalytics();
    await Analytics.insertMany(analyticsData);
    console.log(`✅ Created ${analyticsData.length} analytics records.`);

    // Create sample notifications for demo user
    const demoUser = createdUsers.find((u) => u.email === "demo@smarttraffic.com");
    await Notification.create([
      {
        userId: demoUser._id,
        title: "Welcome to AI Smart Traffic!",
        message: "Start by making your first traffic prediction on the dashboard.",
        type: "info"
      },
      {
        userId: demoUser._id,
        title: "Heavy Traffic Alert",
        message: "Heavy congestion detected in Hyderabad city center.",
        type: "warning"
      }
    ]);
    console.log("✅ Created sample notifications.");

    console.log("\n🎉 Seed complete! Credentials:");
    console.log("   Admin: admin@smarttraffic.com / Admin@1234");
    console.log("   User:  demo@smarttraffic.com  / Demo@1234");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error.message);
    process.exit(1);
  }
};

seed();
