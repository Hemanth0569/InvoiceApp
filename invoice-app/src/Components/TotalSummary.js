import React from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function TotalSummary({
  name,
  email,
  items,
  subtotal = 0,
  tax = 0,
  grandTotal = 0,
  buttonStyle
}) {
  const downloadPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("APXGP Retails", 10, 10);
    doc.setFontSize(12);
    doc.text("Madanapalle, Andhra Pradesh", 10, 17);
    doc.text("Contact: +91-9876543210", 10, 24);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 150, 10);

    doc.setFontSize(14);
    doc.text("Invoice", 10, 35);
    doc.setFontSize(12);
    doc.text(`Name: ${name || "N/A"}`, 10, 43);
    doc.text(`Email: ${email || "N/A"}`, 10, 50);

    const tableData = items.map((item, index) => [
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
    doc.text(`Subtotal: Rs. ${subtotal.toFixed(2)}`, 10, y);
    doc.text(`Tax (18%): Rs. ${tax.toFixed(2)}`, 10, y + 10);
    doc.setFontSize(13);
    doc.text(`Grand Total: Rs. ${grandTotal.toFixed(2)}`, 10, y + 20);
    doc.setFontSize(12);
    doc.text("Thank you for shopping with us!", 10, y + 35);

    doc.save("invoice.pdf");
  };

  return (
    <div style={{ marginTop: "30px", paddingTop: "10px", borderTop: "1px solid #ccc" }}>
      <p><strong>Subtotal:</strong> Rs. {subtotal.toFixed(2)}</p>
      <p><strong>Tax (18%):</strong> Rs. {tax.toFixed(2)}</p>
      <h3 style={{ color: "#00796b" }}>Grand Total: Rs. {grandTotal.toFixed(2)}</h3>
      <button style={{ ...buttonStyle, marginTop: "15px" }} onClick={downloadPDF}>
        Download PDF
      </button>
    </div>
  );
}

export default TotalSummary;

