import React from "react";

function ItemsList({ items, setItems, handleChange, deleteItem, addItem, inputStyle, buttonStyle }) {
  return (
    <div style={{ marginBottom: "25px" }}>
      {items.map((item, index) => (
        <div key={index} style={{ display: "flex", gap: "10px", marginBottom: "10px", alignItems: "center" }}>
          <input
            type="text"
            placeholder="Item"
            value={item.desc}
            onChange={(e) => handleChange(index, "desc", e.target.value)}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="Price"
            value={item.price}
            onChange={(e) => handleChange(index, "price", e.target.value)}
            style={inputStyle}
          />
          <input
            type="number"
            placeholder="Qty"
            value={item.qty}
            onChange={(e) => handleChange(index, "qty", e.target.value)}
            style={inputStyle}
          />
          <span>Rs. {item.total.toFixed(2)}</span>
          <button style={buttonStyle} onClick={() => deleteItem(index)}>Delete</button>
        </div>
      ))}
      <button style={buttonStyle} onClick={addItem}>Add Item</button>
    </div>
  );
}

export default ItemsList;