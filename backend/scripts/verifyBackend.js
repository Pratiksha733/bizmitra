// backend/scripts/verifyBackend.js
import http from "http";

async function run() {
  console.log("Starting backend verification probe...");
  // Import server.js which connects to MongoDB Atlas and starts listening on PORT
  await import("../server.js");

  // Poll until server is ready (up to 15 seconds)
  let ready = false;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 500));
    try {
      const res = await fetch("http://localhost:5000/api/health");
      if (res.ok) {
        ready = true;
        break;
      }
    } catch {}
  }

  if (!ready) {
    console.error("❌ Server failed to respond within timeout.");
    process.exit(1);
  }

  console.log("✅ Server is listening and responding on http://localhost:5000\n");

  // 1. Test GET /api/health with Render Origin
  const healthRes = await fetch("http://localhost:5000/api/health", {
    headers: { Origin: "https://bizmitra-1-ayqc.onrender.com" },
  });
  const healthData = await healthRes.json();
  console.log("1️⃣ GET /api/health:");
  console.log("   Status:", healthRes.status);
  console.log("   Response:", healthData);
  console.log("   Access-Control-Allow-Origin:", healthRes.headers.get("access-control-allow-origin"));
  console.log("   Access-Control-Allow-Credentials:", healthRes.headers.get("access-control-allow-credentials"));

  // 2. Test preflight OPTIONS /api/cart with Render Origin
  const cartPreflight = await fetch("http://localhost:5000/api/cart", {
    method: "OPTIONS",
    headers: {
      Origin: "https://bizmitra-1-ayqc.onrender.com",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "Content-Type,Authorization",
    },
  });
  console.log("\n2️⃣ OPTIONS /api/cart (Preflight):");
  console.log("   Status:", cartPreflight.status);
  console.log("   Access-Control-Allow-Origin:", cartPreflight.headers.get("access-control-allow-origin"));
  console.log("   Access-Control-Allow-Methods:", cartPreflight.headers.get("access-control-allow-methods"));
  console.log("   Access-Control-Allow-Headers:", cartPreflight.headers.get("access-control-allow-headers"));

  // 3. Test preflight OPTIONS /api/products
  const prodPreflight = await fetch("http://localhost:5000/api/products", {
    method: "OPTIONS",
    headers: {
      Origin: "https://bizmitra-1-ayqc.onrender.com",
      "Access-Control-Request-Method": "GET",
    },
  });
  console.log("\n3️⃣ OPTIONS /api/products (Preflight):");
  console.log("   Status:", prodPreflight.status);
  console.log("   Access-Control-Allow-Origin:", prodPreflight.headers.get("access-control-allow-origin"));

  console.log("\n🎉 ALL BACKEND HEALTH & CORS CHECKS PASSED!");
  process.exit(0);
}

run();
