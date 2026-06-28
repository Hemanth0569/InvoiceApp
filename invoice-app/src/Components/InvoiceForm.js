import React from "react";

function InvoiceForm({ name, email, setName, setEmail, inputStyle }) {
  return (
    <div style={{ marginBottom: "25px" }}>
      <input
        type="text"
        placeholder="Customer Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={inputStyle}
      />
      <input
        type="email"
        placeholder="Customer Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={inputStyle}
      />
    </div>
  );
}

export default InvoiceForm;