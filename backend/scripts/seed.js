require("dotenv").config();

const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDatabase = require("../src/config/database");
const User = require("../src/models/User");
const Sector = require("../src/models/Sector");
const Site = require("../src/models/Site");
const Intervention = require("../src/models/Intervention");

async function seedData() {
  try {
    await connectDatabase();

    await Promise.all([
      User.deleteMany({}),
      Sector.deleteMany({}),
      Site.deleteMany({}),
      Intervention.deleteMany({}),
    ]);

    const passwordHash = await bcrypt.hash("Password123!", 10);

    const clientOne = await User.create({
      name: "Client Centre",
      email: "client1@example.com",
      passwordHash,
      role: "client",
      active: true,
    });
    const clientTwo = await User.create({
      name: "Client Littoral",
      email: "client2@example.com",
      passwordHash,
      role: "client",
      active: true,
    });
    await User.create({
      name: "Technicien Nord",
      email: "technician1@example.com",
      passwordHash,
      role: "technician",
      active: true,
      available: false,
    });
    await User.create({
      name: "Technicien Sud",
      email: "technician2@example.com",
      passwordHash,
      role: "technician",
      active: true,
      available: false,
    });

    const sectorNorth = await Sector.create({
      code: "NORD",
      name: "Secteur Nord",
      active: true,
    });
    const sectorCentre = await Sector.create({
      code: "CENTRE",
      name: "Secteur Centre",
      active: true,
    });
    const sectorHistory = await Sector.create({
      code: "HISTORIQUE",
      name: "Secteur historique",
      active: false,
    });

    const sites = await Site.insertMany([
      {
        name: "Siège central",
        address: "100 Avenue Mohammed V",
        sector: sectorCentre._id,
        client: clientOne._id,
        location: { type: "Point", coordinates: [-6.8498, 34.0209] },
      },
      {
        name: "Dépôt nord",
        address: "25 Rue Atlas",
        sector: sectorNorth._id,
        client: clientOne._id,
        location: { type: "Point", coordinates: [-6.835, 34.055] },
      },
      {
        name: "Usine historique",
        address: "18 Zone industrielle",
        sector: sectorHistory._id,
        client: clientOne._id,
        location: { type: "Point", coordinates: [-6.880, 33.985] },
      },
      {
        name: "Agence littorale",
        address: "42 Boulevard de l'Ocean",
        sector: sectorNorth._id,
        client: clientTwo._id,
        location: { type: "Point", coordinates: [-6.820, 33.995] },
      },
      {
        name: "Clinique sud",
        address: "9 Avenue des Roses",
        sector: sectorCentre._id,
        client: clientTwo._id,
        location: { type: "Point", coordinates: [-6.860, 33.930] },
      },
      {
        name: "Entrepôt portuaire",
        address: "77 Quai du Port",
        sector: sectorHistory._id,
        client: clientTwo._id,
        location: { type: "Point", coordinates: [-6.805, 33.995] },
      },
    ]);

    const now = new Date();
    const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000);
    const ninetyMinutesAgo = new Date(now.getTime() - 90 * 60 * 1000);

    await Intervention.insertMany([
      {
        reference: "INT-001",
        title: "Fuite d'eau",
        description: "Une fuite est visible dans le local technique.",
        status: "open",
        client: clientOne._id,
        site: sites[0]._id,
        sector: sectorCentre._id,
        location: sites[0].location,
        history: [{ status: "open", actor: clientOne._id }],
      },
      {
        reference: "INT-002",
        title: "Eclairage défectueux",
        description: "Plusieurs luminaires ne s'allument plus.",
        status: "open",
        client: clientOne._id,
        site: sites[1]._id,
        sector: sectorNorth._id,
        location: sites[1].location,
        history: [{ status: "open", actor: clientOne._id }],
      },
      {
        reference: "INT-003",
        title: "Climatisation en panne",
        description: "La climatisation ne produit plus d'air froid.",
        status: "open",
        client: clientOne._id,
        site: sites[2]._id,
        sector: sectorHistory._id,
        location: sites[2].location,
        history: [{ status: "open", actor: clientOne._id }],
      },
      {
        reference: "INT-004",
        title: "Interphone hors service",
        description: "L'interphone ne communique plus avec l'accueil.",
        status: "assigned",
        client: clientTwo._id,
        site: sites[3]._id,
        sector: sectorNorth._id,
        location: sites[3].location,
        history: [{ status: "open", actor: clientTwo._id }],
      },
      {
        reference: "INT-005",
        title: "Portail bloqué",
        description: "Le portail est bloqué en position ouverte.",
        status: "in_progress",
        client: clientTwo._id,
        site: sites[4]._id,
        sector: sectorCentre._id,
        location: sites[4].location,
        history: [{ status: "open", actor: clientTwo._id }],
      },
      {
        reference: "INT-006",
        title: "Réparation terminée en 30 minutes",
        description: "L'installation électrique est restaurée.",
        status: "completed",
        client: clientOne._id,
        site: sites[0]._id,
        sector: sectorCentre._id,
        location: sites[0].location,
        closedAt: now,
        createdAt: thirtyMinutesAgo,
        history: [{ status: "open", actor: clientOne._id }],
      },
      {
        reference: "INT-007",
        title: "Réparation terminée en 90 minutes",
        description: "Le réseau a été remis en fonctionnement.",
        status: "completed",
        client: clientOne._id,
        site: sites[1]._id,
        sector: sectorNorth._id,
        location: sites[1].location,
        closedAt: now,
        createdAt: ninetyMinutesAgo,
        history: [{ status: "open", actor: clientOne._id }],
      },
      {
        reference: "INT-008",
        title: "Caméra indisponible",
        description: "Une caméra du parking ne transmet plus.",
        status: "open",
        client: clientTwo._id,
        site: sites[5]._id,
        sector: sectorHistory._id,
        location: sites[5].location,
        history: [{ status: "open", actor: clientTwo._id }],
      },
      {
        reference: "INT-009",
        title: "Alarme anormale",
        description: "L'alarme se déclenche sans alerte réelle.",
        status: "open",
        client: clientTwo._id,
        site: sites[3]._id,
        sector: sectorNorth._id,
        location: sites[3].location,
        history: [{ status: "open", actor: clientTwo._id }],
      },
      {
        reference: "INT-010",
        title: "Test de maintenance",
        description: "Contrôle préventif demandé par le client.",
        status: "open",
        client: clientOne._id,
        site: sites[2]._id,
        sector: sectorHistory._id,
        location: sites[2].location,
        history: [{ status: "open", actor: clientOne._id }],
      },
    ]);

    console.log("Seed data added.");
    console.log("Client: client1@example.com / Password123!");
    console.log("Technician: technician1@example.com / Password123!");
  } catch (error) {
    console.error("Could not add seed data:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedData();
