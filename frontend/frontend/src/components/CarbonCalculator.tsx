import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import './CarbonCalculator.css'

// Simplified, commonly-used emission factors for a demo calculator.
const FACTORS = {
  transportPerKm: 0.21, // kg CO2 per km driven (average petrol car)
  electricityPerKwh: 0.475, // kg CO2 per kWh (grid average)
  wastePerKg: 0.57, // kg CO2 per kg landfill waste
  diet: {
    vegan: 1.5,
    vegetarian: 1.7,
    mixed: 2.5,
    'meat-heavy': 3.3,
  } as Record<string, number>, // tons CO2 per year from diet
}

const CarbonCalculator: React.FC = () => {
  const { currentUser } = useAuth()
  const { addCarbonRecord, carbonRecords } = useData()

  const [inputs, setInputs] = useState({
    transportKm: '',
    electricityKwh: '',
    dietType: 'mixed',
    wasteKg: '',
  })
  const [result, setResult] = useState<null | { total: number; breakdown: Record<string, number> }>(null)
  const [error, setError] = useState('')

  const handleChange = (key: keyof typeof inputs, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }))
  }

  const calculate = (ev: React.FormEvent) => {
    ev.preventDefault()
    const km = parseFloat(inputs.transportKm)
    const kwh = parseFloat(inputs.electricityKwh)
    const waste = parseFloat(inputs.wasteKg)

    if ([km, kwh, waste].some((v) => isNaN(v) || v < 0)) {
      setError('Please enter valid, non-negative numbers for all fields.')
      setResult(null)
      return
    }
    setError('')

    const transportCO2 = (km * 52 * FACTORS.transportPerKm) / 1000 // tons/year, weekly km input
    const electricityCO2 = (kwh * 12 * FACTORS.electricityPerKwh) / 1000 // tons/year, monthly kWh input
    const dietCO2 = FACTORS.diet[inputs.dietType]
    const wasteCO2 = (waste * 52 * FACTORS.wastePerKg) / 1000 // tons/year, weekly waste input

    const total = +(transportCO2 + electricityCO2 + dietCO2 + wasteCO2).toFixed(2)
    const breakdown = {
      Transport: +transportCO2.toFixed(2),
      Electricity: +electricityCO2.toFixed(2),
      Diet: +dietCO2.toFixed(2),
      Waste: +wasteCO2.toFixed(2),
    }
    setResult({ total, breakdown })

    if (currentUser) {
      addCarbonRecord({
        user: currentUser.name,
        transportKm: km,
        electricityKwh: kwh,
        dietType: inputs.dietType,
        wasteKg: waste,
        total,
      })
    }
  }

  const rating = (total: number) => {
    if (total < 3) return { label: 'Low Impact', color: '#3FA34D' }
    if (total < 6) return { label: 'Moderate Impact', color: '#F2B705' }
    return { label: 'High Impact', color: '#e0554a' }
  }

  const myRecords = carbonRecords.filter((r) => r.user === currentUser?.name).slice(0, 5)

  return (
    <div className="carbon-calc">
      <form className="card carbon-form rise" onSubmit={calculate}>
        <h3>🧮 Carbon Footprint Calculator</h3>
        <div className="field">
          <label>Weekly car travel (km)</label>
          <input
            type="number"
            min={0}
            value={inputs.transportKm}
            onChange={(e) => handleChange('transportKm', e.target.value)}
            placeholder="e.g. 60"
          />
        </div>
        <div className="field">
          <label>Monthly electricity usage (kWh)</label>
          <input
            type="number"
            min={0}
            value={inputs.electricityKwh}
            onChange={(e) => handleChange('electricityKwh', e.target.value)}
            placeholder="e.g. 250"
          />
        </div>
        <div className="field">
          <label>Diet type</label>
          <select value={inputs.dietType} onChange={(e) => handleChange('dietType', e.target.value)}>
            <option value="vegan">Vegan</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="mixed">Mixed</option>
            <option value="meat-heavy">Meat-heavy</option>
          </select>
        </div>
        <div className="field">
          <label>Weekly waste generated (kg)</label>
          <input
            type="number"
            min={0}
            value={inputs.wasteKg}
            onChange={(e) => handleChange('wasteKg', e.target.value)}
            placeholder="e.g. 5"
          />
        </div>
        {error && <span className="error">{error}</span>}
        <button type="submit" className="btn full">Calculate My Footprint</button>
      </form>

      {result && (
        <div className="card carbon-result rise">
          <h3>Your Estimated Footprint</h3>
          <div className="result-total" style={{ color: rating(result.total).color }}>
            {result.total} <span>tons CO₂ / year</span>
          </div>
          <div className="result-badge" style={{ background: rating(result.total).color }}>
            {rating(result.total).label}
          </div>
          <div className="breakdown-bars">
            {Object.entries(result.breakdown).map(([key, val]) => (
              <div className="bar-row" key={key}>
                <span>{key}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${Math.min((val / result.total) * 100, 100)}%` }}
                  />
                </div>
                <em>{val}t</em>
              </div>
            ))}
          </div>
        </div>
      )}

      {myRecords.length > 0 && (
        <div className="card carbon-history rise">
          <h3>Recent Calculations</h3>
          <ul>
            {myRecords.map((r) => (
              <li key={r.id}>
                <span>{new Date(r.timestamp).toLocaleDateString()}</span>
                <strong>{r.total}t CO₂</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default CarbonCalculator
