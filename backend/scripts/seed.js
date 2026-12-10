require("dotenv").config();

const crypto = require("crypto");
const mongoose = require("mongoose");
const connectDatabase = require("../src/config/database");
const User = require("../src/models/User");
const Sector = require("../src/models/Sector");
const Site = require("../src/models/Site");
const Intervention = require("../src/models/Intervention");

async function seedData() {
  try {
    await connectDatabase();

    await User.create({
      name: "Sample Technician 1",
      email: "technician1@example.com",
      passwordHash: crypto.randomBytes(32).toString("hex"),
      role: "technician",
      active: false,
    });
       await User.create({
      name: "Sample Technician 2",
      email: "technician2@example.com",
      passwordHash: crypto.randomBytes(32).toString("hex"),
      role: "technician",
      active: false,
    });
    const sampleClient = await User.create({
      name: "Sample Client 1",
      email: "client1@example.com",
      passwordHash: crypto.randomBytes(32).toString("hex"),
      role: "client",
      active: true,
    });
   await User.create({
      name: "Sample Client 2",
      email: "client2@example.com",
      passwordHash: crypto.randomBytes(32).toString("hex"),
    role: "client",
      active: true,
    });
    await User.create({
      name: "Sample Client 3",
      email: "client3@example.com",
      passwordHash: crypto.randomBytes(32).toString("hex"),
  role: "client",
      active: true,
    });

    const sector1 = await Sector.create({
      code: "NORTH 1",
      name: "North Sector",
      description: "Northern service area.",
    });
     const sector2 = await Sector.create({
      code: "NORTH 2",
      name: "North Sector",
      description: "Northern service area.",
    });
     const sector3 = await Sector.create({
      code: "NORTH 3",
      name: "North Sector",
      description: "Northern service area.",
    });

    const sites = await Site.insertMany([
      {
        name: "Central Office",
        address: "100 Main Street",
        sector: sector1._id,
        client: sampleClient._id,
        location: { type: "Point", coordinates: [-6.8498, 34.0209] },
      },
      {
        name: "Riverside Depot",
        address: "25 River Road",
        sector: sector2._id,
        client: sampleClient._id,
        location: { type: "Point", coordinates: [-6.832, 34.012] },
      },
      {
        name: "Riverside Depot",
        address: "25 River Road",
        sector: sector3._id,
        client: sampleClient._id,
        location: { type: "Point", coordinates: [-6.832, 34.012] },
      },
    ]);

    await Intervention.insertMany([
      {
        reference: "INT-1",
        title: "Inspect water line",
        description: "Check the reported pressure drop.",
        status: "open",
        priority: "high",
        client: sampleClient._id,
        site: sites[0]._id,
        sector: sector1._id,
        location: sites[0].location,
      },
      {
        reference: "INT-2",
        title: "Repair depot lighting",
        description: "Replace the damaged entrance light.",
        status: "in_progress",
        priority: "medium",
        client: sampleClient._id,
        site: sites[1]._id,
        sector: sector2._id,
        location: sites[1].location,
      },
    ]);

    console.log("Seed data added.");
  } catch (error) {
    console.error("Could not add seed data : ", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedData();
