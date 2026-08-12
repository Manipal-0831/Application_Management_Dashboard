// Seeds the database with 20 realistic application records so the dashboard
// is populated on first run. Safe to re-run: it clears the table first.
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const raw = [
  ["APP-1001", "Rahul Sharma", "rahul@example.com", "9876543210", "Hyderabad", "ABC University", "MBA", 2027, 450000, "Pending", "2026-08-10"],
  ["APP-1002", "Priya Reddy", "priya@example.com", "9876543211", "Vijayawada", "XYZ Institute", "BTech", 2028, 600000, "Approved", "2026-08-09"],
  ["APP-1003", "Arjun Kumar", "arjun@example.com", "9876543212", "Chennai", "Global University", "MS", 2027, 850000, "Rejected", "2026-08-08"],
  ["APP-1004", "Sneha Rao", "sneha@example.com", "9876543213", "Bengaluru", "National Institute", "MBA", 2027, 500000, "Pending", "2026-08-08"],
  ["APP-1005", "Vikram Singh", "vikram@example.com", "9876543214", "Delhi", "ABC University", "BTech", 2028, 350000, "Approved", "2026-08-07"],
  ["APP-1006", "Ananya Das", "ananya@example.com", "9876543215", "Kolkata", "East Coast University", "MS", 2027, 900000, "Pending", "2026-08-07"],
  ["APP-1007", "Rohan Mehta", "rohan@example.com", "9876543216", "Mumbai", "Western Institute", "MBA", 2026, 550000, "Rejected", "2026-08-06"],
  ["APP-1008", "Keerthi Nair", "keerthi@example.com", "9876543217", "Kochi", "South University", "BTech", 2028, 400000, "Approved", "2026-08-06"],
  ["APP-1009", "Aditya Verma", "aditya@example.com", "9876543218", "Pune", "Tech University", "MS", 2027, 750000, "Pending", "2026-08-05"],
  ["APP-1010", "Megha Iyer", "megha@example.com", "9876543219", "Chennai", "National Institute", "MBA", 2027, 650000, "Approved", "2026-08-05"],
  ["APP-1011", "Karthik Rao", "karthik@example.com", "9876543220", "Hyderabad", "Global University", "BTech", 2028, 300000, "Pending", "2026-08-04"],
  ["APP-1012", "Ishita Kapoor", "ishita@example.com", "9876543221", "Delhi", "ABC University", "MS", 2027, 950000, "Rejected", "2026-08-04"],
  ["APP-1013", "Manoj Reddy", "manoj@example.com", "9876543222", "Vijayawada", "XYZ Institute", "MBA", 2026, 475000, "Approved", "2026-08-03"],
  ["APP-1014", "Nisha Patel", "nisha@example.com", "9876543223", "Ahmedabad", "Western Institute", "BTech", 2028, 325000, "Pending", "2026-08-03"],
  ["APP-1015", "Sai Teja", "sai@example.com", "9876543224", "Hyderabad", "South University", "MS", 2027, 800000, "Approved", "2026-08-02"],
  ["APP-1016", "Aarav Shah", "aarav@example.com", "9876543225", "Mumbai", "Tech University", "MBA", 2027, 525000, "Pending", "2026-08-02"],
  ["APP-1017", "Divya Menon", "divya@example.com", "9876543226", "Kochi", "East Coast University", "BTech", 2028, 375000, "Rejected", "2026-08-01"],
  ["APP-1018", "Varun Joshi", "varun@example.com", "9876543227", "Pune", "National Institute", "MS", 2027, 700000, "Approved", "2026-08-01"],
  ["APP-1019", "Pooja Singh", "pooja@example.com", "9876543228", "Delhi", "Global University", "MBA", 2027, 480000, "Pending", "2026-07-31"],
  ["APP-1020", "Naveen Kumar", "naveen@example.com", "9876543229", "Chennai", "ABC University", "BTech", 2028, 420000, "Approved", "2026-07-30"],
];

async function main() {
  console.log("Clearing existing applications...");
  await prisma.application.deleteMany();

  console.log("Inserting seed applications...");
  for (const row of raw) {
    const [
      applicationCode,
      applicantName,
      email,
      phone,
      city,
      institution,
      course,
      graduationYear,
      requestedAmount,
      status,
      appliedAt,
    ] = row;

    await prisma.application.create({
      data: {
        applicationCode,
        applicantName,
        email,
        phone,
        city,
        institution,
        course,
        graduationYear,
        requestedAmount,
        status,
        appliedAt: new Date(appliedAt),
      },
    });
  }

  console.log(`Seeded ${raw.length} applications.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
