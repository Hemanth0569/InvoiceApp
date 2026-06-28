import React, { useState } from "react";
import InvoiceForm from "./Components/InvoiceForm";
import ItemsList from "./Components/ItemsList";
import TotalSummary from "./Components/TotalSummary";
import InvoiceHistory from "./Components/InvoiceHistory";

function App() {
  const [items, setItems] = useState([{ desc: "", price: "", qty: "", total: 0 }]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  const handleChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    const price = parseFloat(updated[index].price) || 0;
    const qty = parseInt(updated[index].qty) || 0;
    updated[index].total = price * qty;
    setItems(updated);
  };

  const addItem = () => setItems([...items, { desc: "", price: "", qty: "", total: 0 }]);
  const deleteItem = (index) => {
    const updated = [...items];
    updated.splice(index, 1);
    setItems(updated);
  };

  const subtotal = items.reduce((acc, item) => acc + item.total, 0);
  const tax = subtotal * 0.18;
  const grandTotal = subtotal + tax;

  const sendToBackend = async () => {

    try {
      const response = await fetch("http://localhost:5000/save-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, items }),
      });
      const result = await response.json();
      console.log(result.message);
      alert("✅ Invoice submitted successfully!");
      setName("");
      setEmail("");
      setItems([{ desc: "", price: "", qty: "", total: 0 }]);
      window.location.reload();
    } catch (err) {
      console.error("Error sending invoice:", err);
      alert("❌ Failed to submit invoice");
    }
  };

  const inputStyle = { padding: "8px", marginRight: "10px", borderRadius: "4px", border: "1px solid #ccc", width: "150px" };
  const buttonStyle = { padding: "8px 16px", backgroundColor: "#00796b", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" };
  const containerStyle = { marginTop: "40px", padding: "20px", backgroundColor: "#fff", borderRadius: "8px", boxShadow: "0 0 8px rgba(0,0,0,0.05)" };

  return (
    <div style={{ background: "#f9f9f9", padding: "30px", maxWidth: "900px", margin: "auto", fontFamily: "Segoe UI, sans-serif", color: "#333" }}>
      <h2 style={{ color: "#00796b" }}>Invoice Generator</h2>
      <InvoiceForm name={name} email={email} setName={setName} setEmail={setEmail} inputStyle={inputStyle} />
      <ItemsList items={items} setItems={setItems} handleChange={handleChange} deleteItem={deleteItem} addItem={addItem} inputStyle={inputStyle} buttonStyle={buttonStyle} />
      <TotalSummary name={name} email={email} items={items} subtotal={subtotal} tax={tax} grandTotal={grandTotal} buttonStyle={buttonStyle} />
      <button style={{ ...buttonStyle, marginTop: "20px" }} onClick={sendToBackend}>Submit Invoice to Backend</button>
      <br></br>
      <button style={{ ...buttonStyle, marginTop: "20px" }} onClick={() => setShowHistory(!showHistory)}>{showHistory ? "Hide Invoice History" : "Show Invoice History"}</button>
      {showHistory && <InvoiceHistory />}
    </div>
  );
}

export default App;
