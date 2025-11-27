import { storage as dbStorage } from "../storage";

async function run() {
  console.log("Seeding sample data...");

  // Create demo user
  const demoEmail = "tester+demo@finote.app";
  let user = await dbStorage.getUserByFirebaseUid("seed-demo-user");
  if (!user) {
    user = await dbStorage.createUser({
      email: demoEmail,
      firebaseUid: "seed-demo-user",
      displayName: "Seed Demo",
      photoUrl: null,
    });
    console.log("Created demo user:", user.id);
  } else {
    console.log("Demo user already exists:", user.id);
  }

  // Create transactions (income + expenses)
  const now = new Date();
  const transactions = [
    { description: "Monthly Salary", amount: "50000", type: "income", category: "Income", date: now },
    { description: "Rent", amount: "15000", type: "expense", category: "Housing", date: now },
    { description: "Groceries", amount: "3000", type: "expense", category: "Groceries", date: now },
    { description: "Spotify Subscription", amount: "500", type: "expense", category: "Entertainment", date: now },
    { description: "Freelance", amount: "8000", type: "income", category: "Income", date: now },
  ];

  for (const t of transactions) {
    try {
      const created = await dbStorage.createTransaction({ ...t, userId: user.id });
      console.log("Created transaction:", created.id);
    } catch (err) {
      console.error("Error creating transaction:", err);
    }
  }

  // Create a subscription
  try {
    const sub = await dbStorage.createSubscription({
      userId: user.id,
      name: "Netflix",
      amount: "1200",
      category: "Entertainment",
      billingCycle: "monthly",
      nextPaymentDate: new Date(),
      isActive: true,
    });
    console.log("Created subscription:", sub.id);
  } catch (err) {
    console.error("Error creating subscription:", err);
  }

  console.log("Seeding complete. User id:", user.id);
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
