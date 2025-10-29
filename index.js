// ---------------------------
// 🌐 Import Dependencies
// ---------------------------
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config(); // Load environment variables from .env file

const app = express();
const port = process.env.PORT || 3000;

// ---------------------------
// ⚙️ Middleware
// ---------------------------
app.use(cors());
app.use(express.json());

// ---------------------------
// 🔗 MongoDB Connection Setup
// ---------------------------
// Use credentials from .env (kept secret)
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@simplecrudserver.fyfvvbn.mongodb.net/?appName=simpleCRUDserver`;

// Create MongoDB client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// ---------------------------
// 🧠 API Routes
// ---------------------------
app.get("/", (req, res) => {
  res.send("Simple CRUD Server is Running 🚀");
});

// ---------------------------
// 🧩 Main Function (Connect DB + Routes)
// ---------------------------
async function run() {
  try {
    console.log("⏳ Connecting to MongoDB Atlas...");
    await client.connect();

    // Select database and collection
    const usersDB = client.db("usersDB");
    const usersCollection = usersDB.collection("users");

    // ---- CREATE ----
    app.post("/users", async (req, res) => {
      const newUser = req.body;
      console.log("📥 Adding new user:", newUser);
      const result = await usersCollection.insertOne(newUser);
      res.send(result);
    });

    // ---- READ ----
    app.get("/users", async (req, res) => {
      const cursor = usersCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // ---- READ ONE ----
    app.get("/users/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await usersCollection.findOne(query);
      res.send(result);
    });

    // ---- UPDATE ----
    app.patch("/users/:id", async (req, res) => {
      const id = req.params.id;
      const updatedUser = req.body;
      console.log("🛠 Updating user:", id, updatedUser);

      const query = { _id: new ObjectId(id) };
      const update = {
        $set: {
          name: updatedUser.name,
          email: updatedUser.email,
        },
      };
      const result = await usersCollection.updateOne(query, update);
      res.send(result);
    });

    // ---- DELETE ----
    app.delete("/users/:id", async (req, res) => {
      const id = req.params.id;
      console.log("🗑️ Deleting user:", id);
      const query = { _id: new ObjectId(id) };
      const result = await usersCollection.deleteOne(query);
      res.send(result);
    });

    // Test connection
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Successfully connected to MongoDB!");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  }
}

run().catch(console.dir);

// ---------------------------
// 🚀 Start Server
// ---------------------------
app.listen(port, () => {
  console.log(`✅ Server is running on port: ${port}`);
});
