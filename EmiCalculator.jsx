import { useState } from "react";

export default function EmiCalculator({ price }) {
  const [months, setMonths] = useState(6);
  const [rate, setRate] = useState(12); // yearly interest %

  const r = rate / 12 / 100;
  const emi =
    r === 0 ? price / months : (price * r) / (1 - Math.pow(1 + r, -months));

  return (
    <div>
      <h3>EMI estimate</h3>
      <label>
        Months{" "}
        <select value={months} onChange={(e) => setMonths(Number(e.target.value))}>
          {[3, 6, 9, 12, 24].map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </label>{" "}
      <label>
        Interest % per year{" "}
        <input
          type="number"
          min="0"
          value={rate}
          onChange={(e) => setRate(Math.max(0, Number(e.target.value)))}
        />
      </label>
      <p>₹{Math.ceil(emi).toLocaleString("en-IN")} per month</p>
    </div>
  );
}
