// import React, { useEffect, useState } from "react";

// function InvoiceHistory({ containerStyle }) {
//   const [invoices, setInvoices] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetch("http://localhost:5000/all-invoices")
//       .then((res) => res.json())
//       .then((data) => {
//         setInvoices(data);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error("Error fetching invoices:", err);
//         setLoading(false);
//       });
//   }, []);

//   if (loading) return <div>Loading invoice history...</div>;
//   if (invoices.length === 0) return <div>No invoices found.</div>;

//   return (
//     <div style={containerStyle}>
//       <h3>Processed Invoice History</h3>
//       {invoices.map((invoice, idx) => (
//         <div key={idx} style={{ borderBottom: "1px solid #ccc", marginBottom: "14px", paddingBottom: "8px" }}>
//           <strong>Customer:</strong> {invoice.name} <br />
//           <strong>Email:</strong> {invoice.email} <br />
//           <strong>Items:</strong>
//           <ul>
//             {invoice.items.map((item, iidx) => (
//               <li key={iidx}>
//                 {item.desc} - ₹{item.price} x {item.qty} = ₹{item.total}
//               </li>
//             ))}
//           </ul>
//         </div>
//       ))}
//     </div>
//   );
// }
// // export default InvoiceHistory;
// import React, { useEffect, useState } from "react";

// function InvoiceHistory() {
//   const [invoices, setInvoices] = useState([]);

//   useEffect(() => {
//     fetch("http://localhost:5000/all-invoices")
//       .then((res) => res.json())
//       .then(setInvoices)
//       .catch(console.error);
//   }, []);

//   const deleteInvoice = (id) => {
//     fetch(`http://localhost:5000/delete-invoice/${id}`, { method: "DELETE" })
//       .then(() => setInvoices(invoices.filter((inv) => inv._id !== id)))
//       .catch(console.error);
//   };

//   const printInvoice = (invoice) => {
//     const jsonStr = JSON.stringify(invoice, null, 2);
//     const printWindow = window.open("", "_blank");
//     printWindow.document.write(`
//       <html>
//       <head><title>Print Invoice</title></head>
//       <body>
//       <pre style="font-family: monospace;">${jsonStr}</pre>
//       </body>
//       </html>
//     `);
//     printWindow.document.close();
//     printWindow.print();
//   };

//   const editInvoice = (invoice) => {
//     alert("Edit functionality to be implemented with pre-filled form.");
//     // Implement prefill form for editing here
//   };

//   return (
//     <div>
//       <h3>Processed Invoice History</h3>
//       {invoices.map((inv) => (
//         <div key={inv._id} style={{ borderBottom: "1px solid #ccc", marginBottom: "10px", paddingBottom: "10px" }}>
//           <p><strong>Customer:</strong> {inv.name || "N/A"}</p>
//           <p><strong>Email:</strong> {inv.email || "N/A"}</p>
//           <p><strong>Items:</strong></p>
//           <ul>
//             {inv.items && inv.items.length > 0
//               ? inv.items.map((item, i) => (
//                   <li key={i}>{item.desc} - ₹{item.price} x {item.qty} = ₹{item.total}</li>
//                 ))
//               : "No items listed"}
//           </ul>
//           <button onClick={() => deleteInvoice(inv._id)}>Delete</button>
//           <button onClick={() => printInvoice(inv)}>Print</button>
//           <button onClick={() => editInvoice(inv)}>Edit</button>
//         </div>
//       ))}
//     </div>
//   );
// }

// export default InvoiceHistory;
import React, { useEffect, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function InvoiceHistory() {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/all-invoices")
      .then((res) => res.json())
      .then(setInvoices)
      .catch(console.error);
  }, []);

  const deleteInvoice = (id) => {
    fetch(`http://localhost:5000/delete-invoice/${id}`, { method: "DELETE" })
      .then(() => setInvoices(invoices.filter((inv) => inv._id !== id)))
      .catch(console.error);
  };

  const printInvoice = (invoice) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Krishna Retails", 10, 10);
    doc.setFontSize(12);
    doc.text("Madanapalle, Andhra Pradesh", 10, 17);
    doc.text("Contact: +91-9876543210", 10, 24);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 150, 10);

    doc.setFontSize(14);
    doc.text("Invoice", 10, 35);
    doc.setFontSize(12);
    doc.text(`Name: ${invoice.name || "N/A"}`, 10, 43);
    doc.text(`Email: ${invoice.email || "N/A"}`, 10, 50);

    const tableData = invoice.items.map((item, index) => [
      index + 1,
      item.desc || "",
      `Rs. ${item.price || 0}`,
      item.qty || 0,
      `Rs. ${(item.total || 0).toFixed(2)}`
    ]);

    autoTable(doc, {
      startY: 60,
      head: [["#", "Item", "Price", "Qty", "Total"]],
      body: tableData,
      headStyles: {
        fillColor: [0, 150, 136],
        textColor: 255,
        halign: "center",
        fontStyle: "bold"
      },
      styles: {
        halign: "center",
        cellPadding: 4,
        fontSize: 11,
        textColor: 50
      },
      alternateRowStyles: {
        fillColor: [240, 248, 255]
      }
    });

    const y = doc.lastAutoTable.finalY + 10;
    const subtotal = invoice.items.reduce((acc, item) => acc + (item.total || 0), 0);
    const tax = subtotal * 0.18;
    const grandTotal = subtotal + tax;

    doc.text(`Subtotal: Rs. ${subtotal.toFixed(2)}`, 10, y);
    doc.text(`Tax (18%): Rs. ${tax.toFixed(2)}`, 10, y + 10);
    doc.setFontSize(13);
    doc.text(`Grand Total: Rs. ${grandTotal.toFixed(2)}`, 10, y + 20);
    doc.setFontSize(12);
    doc.text("Thank you for shopping with us!", 10, y + 35);

    doc.save(`invoice_${invoice._id}.pdf`);
  };



  return (
    <div>
      <h3>Processed Invoice History</h3>
      {invoices.map((inv) => (
        <div key={inv._id} style={{ borderBottom: "1px solid #ccc", marginBottom: "10px", paddingBottom: "10px" }}>
          <p><strong>Customer:</strong> {inv.name || "N/A"}</p>
          <p><strong>Email:</strong> {inv.email || "N/A"}</p>
          <p><strong>Items:</strong></p>
          <ul>
            {inv.items && inv.items.length > 0
              ? inv.items.map((item, i) => (
                  <li key={i}>{item.desc} - ₹{item.price} x {item.qty} = ₹{item.total}</li>
                ))
              : "No items listed"}
          </ul>
          <button onClick={() => deleteInvoice(inv._id)}>Delete</button>
          <button onClick={() => printInvoice(inv)}>Download</button>
        </div>
      ))}
    </div>
  );
}

export default InvoiceHistory;
