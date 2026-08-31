// utils/demoUsers.js
// Mock/demo login accounts for the SIH judging demo.
// No real password auth is needed for a prototype - the judges
// just pick a role and go straight into that dashboard.

const DEMO_USERS = [
  {
    id: 1,
    role: "farmer",
    name: "Ramesh Kumar",
    subtitle: "Individual Farmer",
    location: "Kamrup Rural, Assam",
  },
  {
    id: 2,
    role: "farmer", // FPOs use the same dashboard as farmers in this prototype
    name: "Brahmaputra Farmers FPO",
    subtitle: "Farmer Producer Organisation",
    location: "Nagaon, Assam",
  },
  {
    id: 3,
    role: "buyer",
    name: "FreshMart Restaurant",
    subtitle: "Bulk Buyer",
    location: "Guwahati, Assam",
  },
  {
    id: 4,
    role: "admin",
    name: "Kissan Connect Admin",
    subtitle: "Platform Administrator",
    location: "Guwahati, Assam",
  },
];

module.exports = DEMO_USERS;
