const express = require("express");
const { MongoClient } = require("mongodb");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Allow your Sheridan website to access the backend
app.use(
    cors({
        origin: "https://masabam.phoenix.sheridanc.on.ca"
    })
);

app.use(express.json());

// MongoDB connection
if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from .env");
}

const client = new MongoClient(process.env.MONGO_URI);

let collection;

// Connect to MongoDB
async function startServer() {
    try {
        await client.connect();

        const database = client.db("entries");

        collection = database.collection("Botanically Alive");

        console.log("Connected to MongoDB successfully!");

        app.listen(process.env.PORT || 3000, () => {
            console.log("Server is running!");
        });
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
    }
}

// Test backend connection
app.get("/", (req, res) => {
    res.send("Plant it All backend is running!");
});

// Save a search to MongoDB
app.post("/api/search-history", async (req, res) => {
    try {
        const { searchQuery } = req.body;

        if (typeof searchQuery !== "string" || !searchQuery.trim()) {
            return res.status(400).json({
                error: "Search query is required"
            });
        }

        const newSearch = {
            searchQuery: searchQuery.trim(),
            dateSearched: new Date()
        };

        await collection.insertOne(newSearch);

        res.status(201).json({
            message: "Search saved successfully"
        });
    } catch (error) {
        console.error("Save error:", error);

        res.status(500).json({
            error: "Could not save search"
        });
    }
});

// Retrieve search history from MongoDB
app.get("/api/search-history", async (req, res) => {
    try {
        const history = await collection.find({}).sort({ dateSearched: -1 }).limit(50).toArray();

        res.json(history);
    } catch (error) {
        console.error("Retrieval error:", error);

        res.status(500).json({
            error: "Could not retrieve history"
        });
    }
});

startServer();
