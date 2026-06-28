// const express = require("express");
// const cors = require("cors");
// const fs = require("fs");
// const path = require("path");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // 🔖 Path to save invoices
// const invoicesPath = path.join(__dirname, "data", "invoices.json");

// // ✅ Save invoice to file
// app.post("/save-invoice", (req, res) => {
//   const invoiceData = req.body;

//   fs.readFile(invoicesPath, "utf8", (err, existingData) => {
//     let invoices = [];
//     if (!err && existingData) {
//       try {
//         invoices = JSON.parse(existingData);
//       } catch (parseErr) {
//         console.error("Error parsing JSON:", parseErr);
//       }
//     }

//     invoices.push(invoiceData);

//     fs.writeFile(invoicesPath, JSON.stringify(invoices, null, 2), (writeErr) => {
//       if (writeErr) {
//         console.error("Error saving invoice:", writeErr);
//         return res.status(500).json({ message: "Failed to save invoice" });
//       }

//       console.log("✅ Invoice saved:", invoiceData);
//       res.status(200).json({ message: "Invoice saved successfully" });
//     });
//   });
// });

// // ✅ Retrieve all saved invoices
// app.get("/all-invoices", (req, res) => {
//   fs.readFile(invoicesPath, "utf8", (err, data) => {
//     if (err) {
//       console.error("Error reading invoices:", err);
//       return res.status(500).json({ message: "Could not read invoices" });
//     }

//     try {
//       const invoices = JSON.parse(data);
//       res.status(200).json(invoices);
//     } catch (parseErr) {
//       console.error("JSON parse error:", parseErr);
//       res.status(500).json({ message: "Invalid invoice data" });
//     }
//   });
// });

// const PORT = 5000;
// app.listen(PORT, () => {
//   console.log(`✅ Server running at http://localhost:${PORT}`);
// // });
// const express = require("express");
// const cors = require("cors");
// const mongoose = require("mongoose");

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Connect to MongoDB (update connection string as needed)
// mongoose.connect("mongodb://localhost:27017/invoice-app", {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// });
// const db = mongoose.connection;
// db.on("error", console.error.bind(console, "MongoDB connection error:"));
// db.once("open", () => console.log("✅ Connected to MongoDB!"));

// // Define Mongoose Schemas
// const ItemSchema = new mongoose.Schema({
//   desc: String,
//   price: Number,
//   qty: Number,
//   total: Number,
// });
// const InvoiceSchema = new mongoose.Schema({
//   name: String,
//   email: String,
//   items: [ItemSchema],
// });
// const Invoice = mongoose.model("Invoice", InvoiceSchema);

// // Save invoice to MongoDB
// app.post("/save-invoice", async (req, res) => {
//   try {
//     const { name, email, items } = req.body;
//     const newInvoice = new Invoice({ name, email, items });
//     await newInvoice.save();
//     res.status(200).json({ message: "Invoice saved to MongoDB successfully" });
//   } catch (err) {
//     console.error("MongoDB save error:", err);
//     res.status(500).json({ message: "Failed to save invoice" });
//   }
// });

// // Get all invoices from MongoDB
// app.get("/all-invoices", async (req, res) => {
//   try {
//     const invoices = await Invoice.find().sort({ _id: -1 }).exec();
//     res.status(200).json(invoices);
//   } catch (err) {
//     console.error("MongoDB fetch error:", err);
//     res.status(500).json({ message: "Could not retrieve invoices" });
//   }
// });

// const PORT = 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running at http://localhost:${PORT}`);
// });

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB setup
mongoose.connect("mongodb://localhost:27017/invoice-app");

const ItemSchema = new mongoose.Schema({
  desc: String,
  price: String,
  qty: String,
  total: Number,
});

const InvoiceSchema = new mongoose.Schema({
  name: String,
  email: String,
  items: [ItemSchema],
});

const InvoiceModel = mongoose.model("Invoice", InvoiceSchema);

const jsonPath = path.join(__dirname, "data", "invoices.json");

app.get("/", (req, res) => {
  fs.readFile(jsonPath, "utf8", (err, data) => {
    if (err) {
      res.send("Invoice App Backend is running. (No JSON data yet)");
    } else {
      try {
        const invoices = JSON.parse(data || "[]");
        res.json(invoices.length ? invoices : "Invoice App Backend running");
      } catch {
        res.status(500).send("Invalid JSON content");
      }
    }
  });
});

app.post("/save-invoice", async (req, res) => {
  const source = req.query.source || "mongo";
  const invoice = req.body;

  if (source === "json") {
    fs.readFile(jsonPath, "utf8", (err, data) => {
      let invoices = [];
      if (!err && data) {
        try { invoices = JSON.parse(data); } catch { invoices = []; }
      }
      invoices.push(invoice);
      fs.writeFile(jsonPath, JSON.stringify(invoices, null, 2), writeErr => {
        if (writeErr) return res.status(500).json({ message: "Failed to save invoice to JSON" });
        res.status(200).json({ message: "Invoice saved to JSON file" });
      });
    });
  } else {
    try {
      await new InvoiceModel(invoice).save();
      res.status(200).json({ message: "Invoice saved to MongoDB" });
    } catch (err) {
      res.status(500).json({ message: "MongoDB error", error: err.message });
    }
  }
});

app.get("/all-invoices", async (req, res) => {
  const source = req.query.source || "mongo";
  if (source === "json") {
    fs.readFile(jsonPath, "utf8", (err, data) => {
      if (err) {
        return res.status(500).json({ message: "Failed to read invoices JSON" });
      }
      try {
        const invoices = JSON.parse(data);
        res.status(200).json(invoices);
      } catch {
        res.status(500).json({ message: "Invalid JSON in invoices file" });
      }
    });
  } else {
    try {
      const invoices = await InvoiceModel.find().sort({ _id: -1 });
      res.status(200).json(invoices);
    } catch (err) {
      res.status(500).json({ message: "MongoDB fetch error", error: err.message });
    }
  }
});

app.delete("/delete-invoice/:id", async (req, res) => {
  const id = req.params.id;
  try {
    await InvoiceModel.findByIdAndDelete(id);
    res.status(200).json({ message: "Invoice deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed", error: err.message });
  }
});

app.put("/edit-invoice/:id", async (req, res) => {
  const id = req.params.id;
  const updatedInvoice = req.body;
  try {
    await InvoiceModel.findByIdAndUpdate(id, updatedInvoice);
    res.status(200).json({ message: "Invoice updated" });
  } catch (err) {
    res.status(500).json({ message: "Update failed", error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
