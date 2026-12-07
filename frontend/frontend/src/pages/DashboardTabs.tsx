import React, { useState, useMemo } from 'react'
import { CompanyRecord, EmissionFactors, useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import {
  LineChart,
  AreaChart,
  BarChart,
  StackedBarChart,
  PieChart,
  DonutChart,
  GaugeChart,
  HeatMap,
  RadarChart
} from '../components/Charts'

// =========================================================================
// SVG INLINE ICONS
// =========================================================================
export const Icons = {
  Dashboard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
  ),
  Electricity: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
  ),
  Fuel: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 22V2a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v20M17 10h4a2 2 0 0 1 2 2v8M12 6h.01M8 6h.01M8 10h.01M12 10h.01M8 14h.01M12 14h.01"/></svg>
  ),
  Gas: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2c0 5.523-4.477 10-10 10a10 10 0 0 0 10 10c0-5.523 4.477-10 10-10A10 10 0 0 0 12 2z"/></svg>
  ),
  Renewable: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
  ),
  Water: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-11-7-11S5 10.7 5 15a7 7 0 0 0 7 7z"/></svg>
  ),
  Carbon: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v19M5 12h14M8 5l8 14M8 19l8-14"/></svg>
  ),
  Wastage: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01"/></svg>
  ),
  Reports: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
  ),
  Analytics: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
  ),
  Records: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9M3 20h.01M3 16h.01M3 12h.01M3 8h.01M3 4h.01M8 12h1M8 16h1M8 8h1M13 12h8M13 16h8M13 8h8M8 4h1M13 4h8"/></svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
  )
}

// Convert non-electricity items to equivalent kWh for KPI summary calculations
export const convertToKwh = (source: string, val: number): number => {
  switch (source) {
    case 'Electricity': return val
    case 'Fuel': return val * 9.8 // Avg equivalent kWh per litre diesel/petrol
    case 'Natural Gas': return val * 10.55 // Avg equivalent kWh per m3 natural gas
    case 'Renewable Energy': return val
    case 'Water': return val * 0.001 // water pumping equivalent kWh (negligible but represents index)
    default: return val
  }
}

// =========================================================================
// 1. MAIN OVERVIEW DASHBOARD
// =========================================================================
export const OverviewTab: React.FC<{ companyRecords: CompanyRecord[] }> = ({ companyRecords }) => {
  const calculations = useMemo(() => {
    let totalKwh = 0
    let elecKwh = 0
    let fuelLitres = 0
    let gasM3 = 0
    let carbonKg = 0
    let cost = 0
    let wastedKwh = 0
    let expectedKwhSum = 0
    let actualKwhSum = 0

    companyRecords.forEach(r => {
      if (r.energySource === 'Renewable Energy') {
        // Renewable reduces net footprint but adds to energy metrics
        totalKwh += r.consumption
        return
      }
      
      const kwhVal = convertToKwh(r.energySource, r.consumption)
      totalKwh += kwhVal
      cost += r.cost
      carbonKg += r.carbon

      if (r.energySource === 'Electricity') {
        elecKwh += r.consumption
        if (r.details?.actualEnergy && r.details?.expectedEnergy) {
          actualKwhSum += r.details.actualEnergy
          expectedKwhSum += r.details.expectedEnergy
          if (r.details.actualEnergy > r.details.expectedEnergy) {
            wastedKwh += (r.details.actualEnergy - r.details.expectedEnergy)
          }
        }
      } else if (r.energySource === 'Fuel') {
        fuelLitres += r.consumption
      } else if (r.energySource === 'Natural Gas') {
        gasM3 += r.consumption
      }
    })

    const wastagePct = expectedKwhSum > 0 ? (wastedKwh / expectedKwhSum) * 100 : 4.5
    const effScore = actualKwhSum > 0 ? (expectedKwhSum / actualKwhSum) * 100 : 96

    // Carbon reduction comparison (this month vs last month)
    // Find most recent month emissions and second most recent
    const monthlyEmissions: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      const month = r.date.substring(0, 7)
      monthlyEmissions[month] = (monthlyEmissions[month] || 0) + r.carbon
    })

    const sortedMonths = Object.keys(monthlyEmissions).sort()
    let carbonReductionPct = 3.2 // Seed default if insufficient months
    if (sortedMonths.length >= 2) {
      const currMonthVal = monthlyEmissions[sortedMonths[sortedMonths.length - 1]]
      const prevMonthVal = monthlyEmissions[sortedMonths[sortedMonths.length - 2]]
      if (prevMonthVal > 0) {
        carbonReductionPct = ((prevMonthVal - currMonthVal) / prevMonthVal) * 100
      }
    }

    return {
      totalKwh,
      elecKwh,
      fuelLitres,
      gasM3,
      carbonTons: carbonKg / 1000,
      cost,
      wastagePct,
      effScore,
      carbonReductionPct
    }
  }, [companyRecords])

  // Chart data calculations
  // 1. Monthly Energy Trend (kWh)
  const monthlyTrendData = useMemo(() => {
    const monthlyMap: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      const month = r.date.substring(0, 7)
      monthlyMap[month] = (monthlyMap[month] || 0) + convertToKwh(r.energySource, r.consumption)
    })
    return Object.keys(monthlyMap).sort().map(month => ({
      label: month,
      value: Math.round(monthlyMap[month])
    })).slice(-6) // Last 6 months
  }, [companyRecords])

  // 2. Department-wise Stacked Bar
  const departmentStackedData = useMemo(() => {
    const depts = ['Production', 'R&D', 'Logistics', 'Administration', 'Facilities']
    const deptMap: { [key: string]: { [key: string]: number } } = {}
    depts.forEach(d => {
      deptMap[d] = { Electricity: 0, Fuel: 0, Gas: 0, Water: 0 }
    })

    companyRecords.slice(0, 35).forEach(r => {
      if (deptMap[r.department]) {
        let key = ''
        if (r.energySource === 'Electricity') key = 'Electricity'
        else if (r.energySource === 'Fuel') key = 'Fuel'
        else if (r.energySource === 'Natural Gas') key = 'Gas'
        else if (r.energySource === 'Water') key = 'Water'
        
        if (key) {
          deptMap[r.department][key] += convertToKwh(r.energySource, r.consumption)
        }
      }
    })

    return depts.map(d => ({
      label: d,
      values: [
        Math.round(deptMap[d]['Electricity'] / 1000), // in MWh
        Math.round(deptMap[d]['Fuel'] / 1000),
        Math.round(deptMap[d]['Gas'] / 1000),
        Math.round(deptMap[d]['Water'] / 1000)
      ]
    }))
  }, [companyRecords])

  // 3. Carbon Emissions Breakdown
  const carbonBreakdownData = useMemo(() => {
    const sourceMap: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      sourceMap[r.energySource] = (sourceMap[r.energySource] || 0) + r.carbon
    })
    const colors: { [key: string]: string } = {
      Electricity: '#3FA34D',
      Fuel: '#F2B705',
      'Natural Gas': '#2E86AB',
      Water: '#A8DADC',
      'Renewable Energy': '#4CB05C'
    }
    return Object.keys(sourceMap).map(src => ({
      label: src,
      value: Math.round(sourceMap[src]),
      color: colors[src] || '#888'
    })).filter(x => x.value > 0)
  }, [companyRecords])

  // 4. Energy Source Comparison
  const sourceComparisonData = useMemo(() => {
    const sourceMap: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      sourceMap[r.energySource] = (sourceMap[r.energySource] || 0) + convertToKwh(r.energySource, r.consumption)
    })
    return Object.keys(sourceMap).map(src => ({
      label: src,
      value: Math.round(sourceMap[src] / 1000) // MWh
    })).filter(x => x.value > 0)
  }, [companyRecords])

  // 5. Daily Consumption Trend (simulating daily trend)
  const dailyConsumptionTrend = useMemo(() => {
    return [
      { label: 'Mon', value: 8200 },
      { label: 'Tue', value: 9100 },
      { label: 'Wed', value: 8900 },
      { label: 'Thu', value: 9500 },
      { label: 'Fri', value: 9200 },
      { label: 'Sat', value: 3400 },
      { label: 'Sun', value: 2800 }
    ]
  }, [])

  // 6. Cost analysis by month
  const monthlyCostData = useMemo(() => {
    const costMap: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      const month = r.date.substring(0, 7)
      costMap[month] = (costMap[month] || 0) + r.cost
    })
    return Object.keys(costMap).sort().map(month => ({
      label: month,
      value: Math.round(costMap[month])
    })).slice(-6)
  }, [companyRecords])

  // 8. Energy Wastage Trend
  const wastageTrendData = useMemo(() => {
    const wasteMap: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      if (r.energySource === 'Electricity' && r.details?.actualEnergy && r.details?.expectedEnergy) {
        const month = r.date.substring(0, 7)
        const diff = r.details.actualEnergy - r.details.expectedEnergy
        wasteMap[month] = (wasteMap[month] || 0) + Math.max(0, diff)
      }
    })
    return Object.keys(wasteMap).sort().map(month => ({
      label: month,
      value: Math.round(wasteMap[month])
    })).slice(-6)
  }, [companyRecords])

  // 9. Top Energy Consuming Departments
  const topDepartmentsData = useMemo(() => {
    const deptMap: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      deptMap[r.department] = (deptMap[r.department] || 0) + convertToKwh(r.energySource, r.consumption)
    })
    return Object.keys(deptMap).map(dept => ({
      label: dept,
      value: Math.round(deptMap[dept] / 1000)
    })).sort((a, b) => b.value - a.value)
  }, [companyRecords])

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>Enterprise Analytics Dashboard</h2>
        <p>Real-time corporate resource tracking, carbon indicators, and energy optimization portal.</p>
      </div>

      {/* KPI GRID */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Total Energy</span>
            <span className="kpi-number">{Math.round(calculations.totalKwh).toLocaleString()} kWh</span>
            <span className="kpi-trend positive">⚡ Cumulative index</span>
          </div>
          <div className="kpi-icon-wrapper"><Icons.Dashboard /></div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Electricity</span>
            <span className="kpi-number">{Math.round(calculations.elecKwh).toLocaleString()} kWh</span>
            <span className="kpi-trend neutral">Active Grid Feed</span>
          </div>
          <div className="kpi-icon-wrapper"><Icons.Electricity /></div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Fuel Consumed</span>
            <span className="kpi-number">{Math.round(calculations.fuelLitres).toLocaleString()} L</span>
            <span className="kpi-trend neutral">Logistics + Gensets</span>
          </div>
          <div className="kpi-icon-wrapper"><Icons.Fuel /></div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Natural Gas</span>
            <span className="kpi-number">{Math.round(calculations.gasM3).toLocaleString()} m³</span>
            <span className="kpi-trend neutral">Heating & Thermal</span>
          </div>
          <div className="kpi-icon-wrapper"><Icons.Gas /></div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Carbon Footprint</span>
            <span className="kpi-number">{Math.round(calculations.carbonTons).toLocaleString()} t CO₂e</span>
            <span className={`kpi-trend ${calculations.carbonReductionPct > 0 ? 'positive' : 'negative'}`}>
              {calculations.carbonReductionPct > 0 ? '↓' : '↑'} {Math.abs(calculations.carbonReductionPct).toFixed(1)}% vs. Prev Mo.
            </span>
          </div>
          <div className="kpi-icon-wrapper"><Icons.Carbon /></div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Energy Costs</span>
            <span className="kpi-number">${Math.round(calculations.cost).toLocaleString()}</span>
            <span className="kpi-trend neutral">Utility Billing Ledger</span>
          </div>
          <div className="kpi-icon-wrapper">💵</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Energy Wastage</span>
            <span className="kpi-number">{calculations.wastagePct.toFixed(1)}%</span>
            <span className={`kpi-trend ${calculations.wastagePct < 5 ? 'positive' : 'negative'}`}>
              {calculations.wastagePct < 5 ? 'Acceptable' : 'High Waste Warning'}
            </span>
          </div>
          <div className="kpi-icon-wrapper"><Icons.Wastage /></div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Efficiency Score</span>
            <span className="kpi-number">{calculations.effScore.toFixed(1)}%</span>
            <span className={`kpi-trend ${calculations.effScore > 98 ? 'positive' : 'negative'}`}>
              {calculations.effScore > 98 ? 'Optimal' : 'Needs Optimization'}
            </span>
          </div>
          <div className="kpi-icon-wrapper">🎯</div>
        </div>
      </div>

      {/* CHART SECTION */}
      <div className="chart-matrix">
        <div className="chart-card chart-card-full">
          <div className="chart-card-header">
            <h3>Monthly Energy Consumption Trend (kWh)</h3>
          </div>
          <AreaChart data={monthlyTrendData} height={250} />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Department-wise Energy Consumption (MWh)</h3>
            <div className="chart-legend">
              <span className="legend-item"><span className="legend-color" style={{ backgroundColor: '#3FA34D' }} /> Electricity</span>
              <span className="legend-item"><span className="legend-color" style={{ backgroundColor: '#F2B705' }} /> Fuel</span>
              <span className="legend-item"><span className="legend-color" style={{ backgroundColor: '#2E86AB' }} /> Gas</span>
            </div>
          </div>
          <StackedBarChart
            data={departmentStackedData}
            categories={['Electricity', 'Fuel', 'Natural Gas', 'Water']}
            colors={['#3FA34D', '#F2B705', '#2E86AB', '#A8DADC']}
            height={260}
          />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Carbon Emission Breakdown (kg CO₂e)</h3>
          </div>
          <DonutChart data={carbonBreakdownData} height={260} />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Energy Source Comparison (MWh Equivalent)</h3>
          </div>
          <BarChart data={sourceComparisonData} height={260} color="#2e86ab" />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Current Week Consumption Profile (kWh)</h3>
          </div>
          <AreaChart data={dailyConsumptionTrend} height={260} color="#f2b705" />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Utility Energy Cost Analysis ($)</h3>
          </div>
          <BarChart data={monthlyCostData} height={260} color="#e08e00" />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Energy Efficiency Performance Gauge</h3>
          </div>
          <GaugeChart value={calculations.effScore} title="Performance Score" />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Monthly Electric Wastage Variance (kWh)</h3>
          </div>
          <LineChart data={wastageTrendData} height={260} color="var(--danger)" />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Top Cumulative Resource Consuming Departments (MWh)</h3>
          </div>
          <BarChart data={topDepartmentsData} height={260} horizontal={true} color="#1b4d3e" />
        </div>
      </div>

      {/* RECENT RECORDS TABLE */}
      <div className="table-card">
        <div className="table-header-row">
          <h3>Recent Company Activity Records</h3>
        </div>
        <div className="table-wrapper">
          <table className="enterprise-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Department</th>
                <th>Source Type</th>
                <th>Usage</th>
                <th>Carbon (kg)</th>
                <th>Cost ($)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {companyRecords.slice(0, 5).map((r, i) => (
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>{r.department}</td>
                  <td>{r.energySource}</td>
                  <td>{r.consumption.toLocaleString()} {r.energySource === 'Electricity' ? 'kWh' : r.energySource === 'Fuel' ? 'L' : r.energySource === 'Natural Gas' ? 'm³' : r.energySource === 'Renewable Energy' ? 'kWh' : 'm³'}</td>
                  <td>{r.carbon.toLocaleString()}</td>
                  <td>${r.cost.toLocaleString()}</td>
                  <td>
                    <span className={`badge ${r.status.toLowerCase()}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 2. ELECTRICITY PAGE
// =========================================================================
export const ElectricityTab: React.FC<{
  companyRecords: CompanyRecord[]
  emissionFactors: EmissionFactors
  onAddRecord: (rec: Omit<CompanyRecord, 'id'>) => void
}> = ({ companyRecords, emissionFactors, onAddRecord }) => {
  const { currentUser } = useAuth()
  const [form, setForm] = useState({
    machineName: '',
    department: 'Production',
    powerRating: '',
    numMachines: '1',
    operatingHours: '8',
    workingDays: '22',
    tariff: '0.15'
  })
  const [msg, setMsg] = useState('')

  const activeElecRecords = useMemo(() => {
    return companyRecords.filter(r => r.energySource === 'Electricity')
  }, [companyRecords])

  const totals = useMemo(() => {
    const units = activeElecRecords.reduce((sum, r) => sum + r.consumption, 0)
    const cost = activeElecRecords.reduce((sum, r) => sum + r.cost, 0)
    const carbon = activeElecRecords.reduce((sum, r) => sum + r.carbon, 0)
    const avgEff = activeElecRecords.length 
      ? activeElecRecords.reduce((sum, r) => sum + r.efficiency, 0) / activeElecRecords.length
      : 100
    return { units, cost, carbon, avgEff }
  }, [activeElecRecords])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const power = parseFloat(form.powerRating)
    const count = parseInt(form.numMachines)
    const hours = parseFloat(form.operatingHours)
    const days = parseInt(form.workingDays)
    const tariff = parseFloat(form.tariff)

    if (isNaN(power) || isNaN(count) || isNaN(hours) || isNaN(days) || isNaN(tariff)) {
      setMsg('Please fill in all input fields with valid numbers.')
      return
    }

    const calculatedEnergy = power * count * hours * days
    const cost = calculatedEnergy * tariff
    const carbon = calculatedEnergy * emissionFactors.electricity
    
    // Wastage simulation (introducing slight variance in actual vs expected)
    const actualEnergy = calculatedEnergy * (0.97 + Math.random() * 0.12)
    const efficiency = (calculatedEnergy / actualEnergy) * 100
    const status = efficiency > 102 ? 'Efficient' : efficiency < 95 ? 'Wastage' : 'Warning'

    onAddRecord({
      date: new Date().toISOString().split('T')[0],
      department: form.department,
      energySource: 'Electricity',
      consumption: Math.round(actualEnergy),
      carbon: Math.round(actualEnergy * emissionFactors.electricity),
      cost: Math.round(actualEnergy * tariff),
      efficiency: Math.round(efficiency),
      status,
      details: {
        machineName: form.machineName || 'Industrial Equipment',
        powerRating: power,
        numMachines: count,
        operatingHours: hours,
        workingDays: days,
        tariff,
        expectedEnergy: Math.round(calculatedEnergy),
        actualEnergy: Math.round(actualEnergy),
        wastagePct: Math.max(0, Math.round(((actualEnergy - calculatedEnergy) / calculatedEnergy) * 100)),
        lossCost: Math.max(0, Math.round((actualEnergy - calculatedEnergy) * tariff))
      },
      user: currentUser?.name || 'Admin'
    })

    setMsg('Electricity audit logged successfully!')
    setForm(f => ({ ...f, machineName: '', powerRating: '' }))
    setTimeout(() => setMsg(''), 4000)
  }

  // Monthly trends (Electricity)
  const monthlyTrendData = useMemo(() => {
    const monthlyMap: { [key: string]: number } = {}
    activeElecRecords.forEach(r => {
      const month = r.date.substring(0, 7)
      monthlyMap[month] = (monthlyMap[month] || 0) + r.consumption
    })
    return Object.keys(monthlyMap).sort().map(month => ({
      label: month,
      value: Math.round(monthlyMap[month])
    })).slice(-6)
  }, [activeElecRecords])

  // Top Equipment chart data
  const equipmentComparison = useMemo(() => {
    const equipMap: { [key: string]: number } = {}
    activeElecRecords.slice(0, 15).forEach(r => {
      if (r.details?.machineName) {
        equipMap[r.details.machineName] = (equipMap[r.details.machineName] || 0) + r.consumption
      }
    })
    return Object.keys(equipMap).map(k => ({
      label: k.length > 15 ? k.substring(0, 15) + '..' : k,
      value: equipMap[k]
    })).slice(0, 5)
  }, [activeElecRecords])

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>⚡ Grid Electricity Management</h2>
        <p>Log industrial motors, conveyor arrays, server clusters, and HVAC units to track grid loads.</p>
      </div>

      <div className="form-grid-two-col" style={{ marginBottom: '30px' }}>
        <div className="card">
          <h3>Log New Equipment Energy Audit</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
            <div className="field">
              <label>Machine/System Name</label>
              <input 
                type="text" 
                placeholder="e.g. Assembly HVAC Chiller"
                value={form.machineName}
                onChange={e => setForm({ ...form, machineName: e.target.value })}
                required 
              />
            </div>
            
            <div className="grid-3-col">
              <div className="field">
                <label>Department</label>
                <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                  <option value="Production">Production</option>
                  <option value="R&D">R&D</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Administration">Administration</option>
                  <option value="Facilities">Facilities</option>
                </select>
              </div>
              <div className="field">
                <label>Power Rating (kW)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  value={form.powerRating}
                  onChange={e => setForm({ ...form, powerRating: e.target.value })}
                  required 
                />
              </div>
              <div className="field">
                <label>Number of Machines</label>
                <input 
                  type="number" 
                  value={form.numMachines}
                  onChange={e => setForm({ ...form, numMachines: e.target.value })}
                  required 
                />
              </div>
            </div>

            <div className="grid-3-col">
              <div className="field">
                <label>Operating Hours / Day</label>
                <input 
                  type="number" 
                  step="0.5" 
                  max="24"
                  value={form.operatingHours}
                  onChange={e => setForm({ ...form, operatingHours: e.target.value })}
                  required 
                />
              </div>
              <div className="field">
                <label>Working Days</label>
                <input 
                  type="number" 
                  max="31"
                  value={form.workingDays}
                  onChange={e => setForm({ ...form, workingDays: e.target.value })}
                  required 
                />
              </div>
              <div className="field">
                <label>Electricity Tariff ($/kWh)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={form.tariff}
                  onChange={e => setForm({ ...form, tariff: e.target.value })}
                  required 
                />
              </div>
            </div>

            <button type="submit" className="btn" style={{ width: '100%' }}>Calculate & Log Record</button>
            {msg && <p style={{ color: 'var(--leaf)', fontWeight: 'bold', textAlign: 'center', marginTop: '10px' }}>{msg}</p>}
          </form>
        </div>

        {/* METRICS & AUDIT CARD */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3>Current Grid Metrics Summary</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Consolidated totals of all active electricity audit logs.</p>
          </div>
          
          <div style={{ margin: '24px 0', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ background: 'var(--mint)', padding: '16px', borderRadius: '10px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Total Consumption</span>
              <strong style={{ fontSize: '1.4rem', color: 'var(--forest)' }}>{totals.units.toLocaleString()} kWh</strong>
            </div>
            <div style={{ background: 'var(--mint)', padding: '16px', borderRadius: '10px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Total Utility Costs</span>
              <strong style={{ fontSize: '1.4rem', color: 'var(--forest)' }}>${totals.cost.toLocaleString()}</strong>
            </div>
            <div style={{ background: 'var(--mint)', padding: '16px', borderRadius: '10px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Carbon Emissions</span>
              <strong style={{ fontSize: '1.4rem', color: 'var(--danger)' }}>{totals.carbon.toLocaleString()} kg</strong>
            </div>
            <div style={{ background: 'var(--mint)', padding: '16px', borderRadius: '10px', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Average Grid Efficiency</span>
              <strong style={{ fontSize: '1.4rem', color: 'var(--success)' }}>{totals.avgEff.toFixed(1)}%</strong>
            </div>
          </div>
          
          <div style={{ padding: '10px', borderTop: '1px solid var(--border-card)' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Using current Grid Emission Factor: <strong>{emissionFactors.electricity} kg CO₂ / kWh</strong></span>
          </div>
        </div>
      </div>

      <div className="chart-matrix">
        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Electricity Consumption Monthly Trend (kWh)</h3>
          </div>
          <AreaChart data={monthlyTrendData} height={250} />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Top Energy Consuming Equipment Groups (kWh)</h3>
          </div>
          <BarChart data={equipmentComparison} height={250} color="#3fa34d" />
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 3. FUEL PAGE
// =========================================================================
export const FuelTab: React.FC<{
  companyRecords: CompanyRecord[]
  emissionFactors: EmissionFactors
  onAddRecord: (rec: Omit<CompanyRecord, 'id'>) => void
}> = ({ companyRecords, emissionFactors, onAddRecord }) => {
  const { currentUser } = useAuth()
  const [form, setForm] = useState({
    fuelType: 'Diesel',
    quantity: '',
    pricePerLitre: '1.45',
    vehicleName: '',
    department: 'Logistics'
  })
  const [msg, setMsg] = useState('')

  const activeFuelRecords = useMemo(() => {
    return companyRecords.filter(r => r.energySource === 'Fuel')
  }, [companyRecords])

  const totals = useMemo(() => {
    const consumption = activeFuelRecords.reduce((sum, r) => sum + r.consumption, 0)
    const cost = activeFuelRecords.reduce((sum, r) => sum + r.cost, 0)
    const carbon = activeFuelRecords.reduce((sum, r) => sum + r.carbon, 0)
    return { consumption, cost, carbon }
  }, [activeFuelRecords])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const quantity = parseFloat(form.quantity)
    const price = parseFloat(form.pricePerLitre)
    if (isNaN(quantity) || isNaN(price)) return

    const factor = form.fuelType === 'Diesel' 
      ? emissionFactors.diesel 
      : form.fuelType === 'Petrol' 
        ? emissionFactors.petrol 
        : 0.5 // Biofuel factor

    const cost = quantity * price
    const carbon = quantity * factor

    onAddRecord({
      date: new Date().toISOString().split('T')[0],
      department: form.department,
      energySource: 'Fuel',
      consumption: Math.round(quantity),
      carbon: Math.round(carbon),
      cost: Math.round(cost),
      efficiency: 99,
      status: 'Warning',
      details: {
        fuelType: form.fuelType,
        pricePerLitre: price,
        vehicleName: form.vehicleName || 'Company Vehicle'
      },
      user: currentUser?.name || 'Admin'
    })

    setMsg('Fuel log recorded successfully!')
    setForm(f => ({ ...f, quantity: '', vehicleName: '' }))
    setTimeout(() => setMsg(''), 4000)
  }

  // Monthly trends (Fuel)
  const monthlyTrendData = useMemo(() => {
    const monthlyMap: { [key: string]: number } = {}
    activeFuelRecords.forEach(r => {
      const month = r.date.substring(0, 7)
      monthlyMap[month] = (monthlyMap[month] || 0) + r.consumption
    })
    return Object.keys(monthlyMap).sort().map(month => ({
      label: month,
      value: Math.round(monthlyMap[month])
    })).slice(-6)
  }, [activeFuelRecords])

  // Vehicle-wise usage chart data
  const vehicleComparison = useMemo(() => {
    const vehicleMap: { [key: string]: number } = {}
    activeFuelRecords.slice(0, 15).forEach(r => {
      if (r.details?.vehicleName) {
        vehicleMap[r.details.vehicleName] = (vehicleMap[r.details.vehicleName] || 0) + r.consumption
      }
    })
    return Object.keys(vehicleMap).map(k => ({
      label: k.length > 15 ? k.substring(0, 15) + '..' : k,
      value: vehicleMap[k]
    })).slice(0, 5)
  }, [activeFuelRecords])

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>🚚 Transport & Generator Fuel Management</h2>
        <p>Monitor diesel and gasoline distribution across delivery vehicles, generators, and logistics trucks.</p>
      </div>

      <div className="form-grid-two-col" style={{ marginBottom: '30px' }}>
        <div className="card">
          <h3>Log Vehicle or Generator Fueling</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
            <div className="field">
              <label>Vehicle / Generator Identifier</label>
              <input 
                type="text" 
                placeholder="e.g. Forklift #F3 or Generator G2"
                value={form.vehicleName}
                onChange={e => setForm({ ...form, vehicleName: e.target.value })}
                required 
              />
            </div>
            
            <div className="grid-3-col">
              <div className="field">
                <label>Fuel Type</label>
                <select value={form.fuelType} onChange={e => setForm({ ...form, fuelType: e.target.value })}>
                  <option value="Diesel">Diesel</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Biofuel">Biofuel</option>
                </select>
              </div>
              <div className="field">
                <label>Quantity (Litres)</label>
                <input 
                  type="number" 
                  value={form.quantity}
                  onChange={e => setForm({ ...form, quantity: e.target.value })}
                  required 
                />
              </div>
              <div className="field">
                <label>Price per Litre ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={form.pricePerLitre}
                  onChange={e => setForm({ ...form, pricePerLitre: e.target.value })}
                  required 
                />
              </div>
            </div>

            <div className="grid-3-col">
              <div className="field" style={{ gridColumn: 'span 3' }}>
                <label>Responsible Department</label>
                <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                  <option value="Logistics">Logistics</option>
                  <option value="Production">Production</option>
                  <option value="R&D">R&D</option>
                  <option value="Administration">Administration</option>
                  <option value="Facilities">Facilities</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn" style={{ width: '100%' }}>Calculate & Log Record</button>
            {msg && <p style={{ color: 'var(--leaf)', fontWeight: 'bold', textAlign: 'center', marginTop: '10px' }}>{msg}</p>}
          </form>
        </div>

        {/* METRICS SUMMARY */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3>Corporate Fuel Operations</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Aggregated indicators for fuel purchases and emission impact.</p>
          </div>
          
          <div style={{ margin: '24px 0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '12px' }}>
              <span>Total Litres Pumped</span>
              <strong>{totals.consumption.toLocaleString()} L</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '12px' }}>
              <span>Total Purchasing Cost</span>
              <strong>${totals.cost.toLocaleString()}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px' }}>
              <span>Equivalent Carbon Output</span>
              <strong style={{ color: 'var(--danger)' }}>{totals.carbon.toLocaleString()} kg CO₂e</strong>
            </div>
          </div>
          
          <div style={{ padding: '16px', background: 'var(--mint)', borderRadius: '10px', fontSize: '0.8rem' }}>
            <strong>Emission Coefficients:</strong> Diesel = {emissionFactors.diesel} kg/L | Petrol = {emissionFactors.petrol} kg/L
          </div>
        </div>
      </div>

      <div className="chart-matrix">
        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Monthly Fuel Purchasing Trend (Litres)</h3>
          </div>
          <AreaChart data={monthlyTrendData} height={250} color="#f2b705" />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Vehicle / Machinery Distribution Analysis</h3>
          </div>
          <BarChart data={vehicleComparison} height={250} color="#e08e00" />
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 4. NATURAL GAS PAGE
// =========================================================================
export const NaturalGasTab: React.FC<{
  companyRecords: CompanyRecord[]
  emissionFactors: EmissionFactors
  onAddRecord: (rec: Omit<CompanyRecord, 'id'>) => void
}> = ({ companyRecords, emissionFactors, onAddRecord }) => {
  const { currentUser } = useAuth()
  const [form, setForm] = useState({
    gasType: 'Natural Gas',
    quantity: '',
    price: '0.55',
    department: 'Production'
  })
  const [msg, setMsg] = useState('')

  const activeGasRecords = useMemo(() => {
    return companyRecords.filter(r => r.energySource === 'Natural Gas')
  }, [companyRecords])

  const totals = useMemo(() => {
    const consumption = activeGasRecords.reduce((sum, r) => sum + r.consumption, 0)
    const cost = activeGasRecords.reduce((sum, r) => sum + r.cost, 0)
    const carbon = activeGasRecords.reduce((sum, r) => sum + r.carbon, 0)
    return { consumption, cost, carbon }
  }, [activeGasRecords])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const quantity = parseFloat(form.quantity)
    const price = parseFloat(form.price)
    if (isNaN(quantity) || isNaN(price)) return

    const factor = form.gasType === 'Natural Gas' 
      ? emissionFactors.naturalGas 
      : emissionFactors.lpg

    const cost = quantity * price
    const carbon = quantity * factor

    onAddRecord({
      date: new Date().toISOString().split('T')[0],
      department: form.department,
      energySource: 'Natural Gas',
      consumption: Math.round(quantity),
      carbon: Math.round(carbon),
      cost: Math.round(cost),
      efficiency: 100,
      status: 'Warning',
      details: {
        gasType: form.gasType,
        price
      },
      user: currentUser?.name || 'Admin'
    })

    setMsg('Natural gas record entered successfully!')
    setForm(f => ({ ...f, quantity: '' }))
    setTimeout(() => setMsg(''), 4000)
  }

  // Monthly trends (Natural Gas)
  const monthlyTrendData = useMemo(() => {
    const monthlyMap: { [key: string]: number } = {}
    activeGasRecords.forEach(r => {
      const month = r.date.substring(0, 7)
      monthlyMap[month] = (monthlyMap[month] || 0) + r.consumption
    })
    return Object.keys(monthlyMap).sort().map(month => ({
      label: month,
      value: Math.round(monthlyMap[month])
    })).slice(-6)
  }, [activeGasRecords])

  // Department-wise usage breakdown
  const departmentBreakdown = useMemo(() => {
    const deptMap: { [key: string]: number } = {}
    activeGasRecords.forEach(r => {
      deptMap[r.department] = (deptMap[r.department] || 0) + r.consumption
    })
    const colors = ['#2E86AB', '#3FA34D', '#F2B705', '#D32F2F', '#90A4AE']
    return Object.keys(deptMap).map((dept, i) => ({
      label: dept,
      value: Math.round(deptMap[dept]),
      color: colors[i % colors.length]
    }))
  }, [activeGasRecords])

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>🔥 Natural Gas & LPG Thermal Systems</h2>
        <p>Manage furnace heat, steam boilers, facility heating, and other high-thermal carbon outputs.</p>
      </div>

      <div className="form-grid-two-col" style={{ marginBottom: '30px' }}>
        <div className="card">
          <h3>Register Boiler/Thermal Gas Supply</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
            <div className="grid-2-col">
              <div className="field">
                <label>Gas Type</label>
                <select value={form.gasType} onChange={e => setForm({ ...form, gasType: e.target.value })}>
                  <option value="Natural Gas">Natural Gas (m³)</option>
                  <option value="LPG">LPG (kg)</option>
                </select>
              </div>
              <div className="field">
                <label>Volume / Weight</label>
                <input 
                  type="number" 
                  placeholder={form.gasType === 'Natural Gas' ? 'in cubic meters' : 'in kilograms'}
                  value={form.quantity}
                  onChange={e => setForm({ ...form, quantity: e.target.value })}
                  required 
                />
              </div>
            </div>

            <div className="grid-2-col">
              <div className="field">
                <label>Tariff Unit Cost ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={form.price}
                  onChange={e => setForm({ ...form, price: e.target.value })}
                  required 
                />
              </div>
              <div className="field">
                <label>Department</label>
                <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                  <option value="Production">Production</option>
                  <option value="Facilities">Facilities</option>
                  <option value="R&D">R&D</option>
                  <option value="Administration">Administration</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn" style={{ width: '100%' }}>Calculate & Log Record</button>
            {msg && <p style={{ color: 'var(--leaf)', fontWeight: 'bold', textAlign: 'center', marginTop: '10px' }}>{msg}</p>}
          </form>
        </div>

        {/* METRICS */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3>Thermal Systems Performance</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Totals and coefficients mapping thermal energy output.</p>
          </div>
          
          <div style={{ margin: '20px 0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '8px' }}>
              <span>Total Gas Units Logged</span>
              <strong>{totals.consumption.toLocaleString()} {form.gasType === 'Natural Gas' ? 'm³' : 'kg'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '8px' }}>
              <span>Total Financial Cost</span>
              <strong>${totals.cost.toLocaleString()}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px' }}>
              <span>Carbon Generation (kg)</span>
              <strong style={{ color: 'var(--danger)' }}>{totals.carbon.toLocaleString()} kg CO₂e</strong>
            </div>
          </div>
          
          <div style={{ padding: '12px', background: 'var(--mint)', borderRadius: '10px', fontSize: '0.78rem' }}>
            <strong>Grid Constants:</strong> Nat. Gas = {emissionFactors.naturalGas} kg/m³ | LPG = {emissionFactors.lpg} kg/kg
          </div>
        </div>
      </div>

      <div className="chart-matrix">
        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Monthly Natural Gas Load (Volume)</h3>
          </div>
          <AreaChart data={monthlyTrendData} height={250} color="#2e86ab" />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Departmental Thermal Load Comparison</h3>
          </div>
          <DonutChart data={departmentBreakdown} height={250} />
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 5. RENEWABLE ENERGY PAGE
// =========================================================================
export const RenewableTab: React.FC<{
  companyRecords: CompanyRecord[]
  emissionFactors: EmissionFactors
  onAddRecord: (rec: Omit<CompanyRecord, 'id'>) => void
}> = ({ companyRecords, emissionFactors, onAddRecord }) => {
  const { currentUser } = useAuth()
  const [form, setForm] = useState({
    solarCapacity: '',
    solarHours: '5',
    windCapacity: '',
    windHours: '8',
    operationalDays: '30',
    department: 'Facilities'
  })
  const [msg, setMsg] = useState('')

  const activeRenewableRecords = useMemo(() => {
    return companyRecords.filter(r => r.energySource === 'Renewable Energy')
  }, [companyRecords])

  const totals = useMemo(() => {
    let solarVal = 0
    let windVal = 0
    let offset = 0
    activeRenewableRecords.forEach(r => {
      solarVal += r.details?.solarGenerated || 0
      windVal += r.details?.windGenerated || 0
      offset += r.carbon
    })

    // Total company consumption to find %
    const totalCons = companyRecords
      .filter(r => r.energySource !== 'Renewable Energy')
      .reduce((s, r) => s + convertToKwh(r.energySource, r.consumption), 0)

    const totalGenerated = solarVal + windVal
    const renewablePct = totalCons > 0 ? (totalGenerated / totalCons) * 100 : 8.5

    return {
      solar: solarVal,
      wind: windVal,
      offset,
      netSaved: totalGenerated,
      renewablePct
    }
  }, [activeRenewableRecords, companyRecords])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const solarCap = parseFloat(form.solarCapacity) || 0
    const solarHrs = parseFloat(form.solarHours) || 0
    const windCap = parseFloat(form.windCapacity) || 0
    const windHrs = parseFloat(form.windHours) || 0
    const days = parseInt(form.operationalDays) || 0

    if (solarCap === 0 && windCap === 0) {
      setMsg('Please fill in at least one generating source (Solar or Wind) capacity.')
      return
    }

    const solarGenerated = solarCap * solarHrs * days
    const windGenerated = windCap * windHrs * days
    const totalGenerated = solarGenerated + windGenerated
    
    // Carbon offset is direct replacement of grid electricity
    const carbonOffset = totalGenerated * emissionFactors.electricity

    onAddRecord({
      date: new Date().toISOString().split('T')[0],
      department: form.department,
      energySource: 'Renewable Energy',
      consumption: Math.round(totalGenerated),
      carbon: Math.round(carbonOffset),
      cost: 0, // renewable saves utility bills
      efficiency: 100,
      status: 'Efficient',
      details: {
        solarGenerated: Math.round(solarGenerated),
        windGenerated: Math.round(windGenerated),
        netEnergySaved: Math.round(totalGenerated),
        renewablePct: 100
      },
      user: currentUser?.name || 'Admin'
    })

    setMsg('Renewable energy production logged successfully!')
    setForm(f => ({ ...f, solarCapacity: '', windCapacity: '' }))
    setTimeout(() => setMsg(''), 4000)
  }

  // Monthly trends (Renewable)
  const monthlyTrendData = useMemo(() => {
    const monthlyMap: { [key: string]: number } = {}
    activeRenewableRecords.forEach(r => {
      const month = r.date.substring(0, 7)
      monthlyMap[month] = (monthlyMap[month] || 0) + r.consumption
    })
    return Object.keys(monthlyMap).sort().map(month => ({
      label: month,
      value: Math.round(monthlyMap[month])
    })).slice(-6)
  }, [activeRenewableRecords])

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>🌱 On-site Renewable Clean Energy</h2>
        <p>Track solar photovoltaic arrays and micro wind generators. Calculate green utility production offsets.</p>
      </div>

      <div className="form-grid-two-col" style={{ marginBottom: '30px' }}>
        <div className="card">
          <h3>Log Solar / Wind Grid Injection</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
            <div className="grid-2-col">
              <div className="field">
                <label>Solar Capacity (kW DC)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 50"
                  value={form.solarCapacity}
                  onChange={e => setForm({ ...form, solarCapacity: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Sun Hours / Day (average)</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={form.solarHours}
                  onChange={e => setForm({ ...form, solarHours: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-2-col">
              <div className="field">
                <label>Wind Turbine Capacity (kW)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 15"
                  value={form.windCapacity}
                  onChange={e => setForm({ ...form, windCapacity: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Wind Operating Hours / Day</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={form.windHours}
                  onChange={e => setForm({ ...form, windHours: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-2-col">
              <div className="field">
                <label>Days In Operation</label>
                <input 
                  type="number" 
                  value={form.operationalDays}
                  onChange={e => setForm({ ...form, operationalDays: e.target.value })}
                  required 
                />
              </div>
              <div className="field">
                <label>Department</label>
                <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                  <option value="Facilities">Facilities</option>
                  <option value="Production">Production</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn" style={{ width: '100%' }}>Calculate & Log Record</button>
            {msg && <p style={{ color: 'var(--leaf)', fontWeight: 'bold', textAlign: 'center', marginTop: '10px' }}>{msg}</p>}
          </form>
        </div>

        {/* METRICS SUMMARY */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3>Clean Microgrid Dashboard</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sustainability indicators representing offset parameters.</p>
          </div>
          
          <div style={{ margin: '20px 0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '8px' }}>
              <span>Total Solar Generated</span>
              <strong>{totals.solar.toLocaleString()} kWh</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '8px' }}>
              <span>Total Wind Generated</span>
              <strong>{totals.wind.toLocaleString()} kWh</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '8px' }}>
              <span>Net Energy Injected</span>
              <strong style={{ color: 'var(--success)' }}>{totals.netSaved.toLocaleString()} kWh</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '8px' }}>
              <span>Avoided Carbon Emissions</span>
              <strong style={{ color: 'var(--success)' }}>-{totals.offset.toLocaleString()} kg CO₂</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Renewable Energy Share</span>
              <strong>{totals.renewablePct.toFixed(1)}%</strong>
            </div>
          </div>

          <div className="progress-bar-container" style={{ background: 'var(--mint)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(totals.renewablePct, 100)}%`, background: 'var(--leaf)', height: '100%', borderRadius: '5px', transition: 'width 0.8s ease' }} />
          </div>
        </div>
      </div>

      <div className="chart-matrix">
        <div className="chart-card chart-card-full">
          <div className="chart-card-header">
            <h3>Renewable Green Power Injected Trend (kWh)</h3>
          </div>
          <AreaChart data={monthlyTrendData} height={250} color="var(--success)" />
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 6. WATER PAGE
// =========================================================================
export const WaterTab: React.FC<{
  companyRecords: CompanyRecord[]
  emissionFactors: EmissionFactors
  onAddRecord: (rec: Omit<CompanyRecord, 'id'>) => void
}> = ({ companyRecords, emissionFactors, onAddRecord }) => {
  const { currentUser } = useAuth()
  const [form, setForm] = useState({
    quantity: '',
    price: '2.20',
    purpose: 'Cooling Tower',
    department: 'Production'
  })
  const [msg, setMsg] = useState('')

  const activeWaterRecords = useMemo(() => {
    return companyRecords.filter(r => r.energySource === 'Water')
  }, [companyRecords])

  const totals = useMemo(() => {
    const consumption = activeWaterRecords.reduce((sum, r) => sum + r.consumption, 0)
    const cost = activeWaterRecords.reduce((sum, r) => sum + r.cost, 0)
    const carbon = activeWaterRecords.reduce((sum, r) => sum + r.carbon, 0)
    return { consumption, cost, carbon }
  }, [activeWaterRecords])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const quantity = parseFloat(form.quantity)
    const price = parseFloat(form.price)
    if (isNaN(quantity) || isNaN(price)) return

    const cost = quantity * price
    const carbon = quantity * emissionFactors.water

    onAddRecord({
      date: new Date().toISOString().split('T')[0],
      department: form.department,
      energySource: 'Water',
      consumption: Math.round(quantity),
      carbon: Math.round(carbon),
      cost: Math.round(cost),
      efficiency: 96,
      status: 'Warning',
      details: {
        purpose: form.purpose,
        price
      },
      user: currentUser?.name || 'Admin'
    })

    setMsg('Water consumption logged successfully!')
    setForm(f => ({ ...f, quantity: '' }))
    setTimeout(() => setMsg(''), 4000)
  }

  // Monthly trends (Water)
  const monthlyTrendData = useMemo(() => {
    const monthlyMap: { [key: string]: number } = {}
    activeWaterRecords.forEach(r => {
      const month = r.date.substring(0, 7)
      monthlyMap[month] = (monthlyMap[month] || 0) + r.consumption
    })
    return Object.keys(monthlyMap).sort().map(month => ({
      label: month,
      value: Math.round(monthlyMap[month])
    })).slice(-6)
  }, [activeWaterRecords])

  // Purpose-wise breakdown
  const purposeBreakdown = useMemo(() => {
    const purposeMap: { [key: string]: number } = {}
    activeWaterRecords.forEach(r => {
      const p = r.details?.purpose || 'Sanitation'
      purposeMap[p] = (purposeMap[p] || 0) + r.consumption
    })
    const colors = ['#2E86AB', '#A8DADC', '#4CB05C']
    return Object.keys(purposeMap).map((purp, i) => ({
      label: purp,
      value: Math.round(purposeMap[purp]),
      color: colors[i % colors.length]
    }))
  }, [activeWaterRecords])

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>💧 Water Infrastructure & Consumption</h2>
        <p>Audit cooling towers, industrial washing lines, landscaping systems, and domestic sanitation feeds.</p>
      </div>

      <div className="form-grid-two-col" style={{ marginBottom: '30px' }}>
        <div className="card">
          <h3>Log Facility Water Consumption</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
            <div className="grid-2-col">
              <div className="field">
                <label>Water Consumed (m³ or Kilolitres)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 150"
                  value={form.quantity}
                  onChange={e => setForm({ ...form, quantity: e.target.value })}
                  required 
                />
              </div>
              <div className="field">
                <label>Municipal Tariff ($/m³)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={form.price}
                  onChange={e => setForm({ ...form, price: e.target.value })}
                  required 
                />
              </div>
            </div>

            <div className="grid-2-col">
              <div className="field">
                <label>Usage Purpose</label>
                <select value={form.purpose} onChange={e => setForm({ ...form, purpose: e.target.value })}>
                  <option value="Cooling Tower">Cooling Tower</option>
                  <option value="Industrial Process">Industrial Process</option>
                  <option value="Domestic Sanitation">Domestic Sanitation</option>
                  <option value="Landscaping">Landscaping</option>
                </select>
              </div>
              <div className="field">
                <label>Department</label>
                <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                  <option value="Production">Production</option>
                  <option value="Facilities">Facilities</option>
                  <option value="Administration">Administration</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn" style={{ width: '100%' }}>Calculate & Log Record</button>
            {msg && <p style={{ color: 'var(--leaf)', fontWeight: 'bold', textAlign: 'center', marginTop: '10px' }}>{msg}</p>}
          </form>
        </div>

        {/* METRICS */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3>Municipal Water Account</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Overview of municipal water volumes and associated emissions.</p>
          </div>
          
          <div style={{ margin: '20px 0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '8px' }}>
              <span>Total Volume Consumed</span>
              <strong>{totals.consumption.toLocaleString()} m³</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-card)', paddingBottom: '8px' }}>
              <span>Total Billing Charge</span>
              <strong>${totals.cost.toLocaleString()}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px' }}>
              <span>Indirect Carbon footprint</span>
              <strong style={{ color: 'var(--danger)' }}>{totals.carbon.toLocaleString()} kg CO₂e</strong>
            </div>
          </div>
          
          <div style={{ padding: '12px', background: 'var(--mint)', borderRadius: '10px', fontSize: '0.78rem' }}>
            Indirect carbon represents energy used for filtration, distribution, and treatment (<strong>{emissionFactors.water} kg/m³</strong>).
          </div>
        </div>
      </div>

      <div className="chart-matrix">
        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Monthly Municipal Water Draw (m³)</h3>
          </div>
          <AreaChart data={monthlyTrendData} height={250} color="#2980b9" />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Utilization Category Breakdown</h3>
          </div>
          <DonutChart data={purposeBreakdown} height={250} />
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 7. CARBON MANAGEMENT
// =========================================================================
export const CarbonTab: React.FC<{ companyRecords: CompanyRecord[] }> = ({ companyRecords }) => {
  const totals = useMemo(() => {
    let grossCarbon = 0
    let offsetCarbon = 0
    let energyKwhSum = 0

    companyRecords.forEach(r => {
      if (r.energySource === 'Renewable Energy') {
        offsetCarbon += r.carbon
      } else {
        grossCarbon += r.carbon
        energyKwhSum += convertToKwh(r.energySource, r.consumption)
      }
    })

    const netCarbon = grossCarbon - offsetCarbon
    const carbonIntensity = energyKwhSum > 0 ? (grossCarbon / energyKwhSum) : 0 // kg CO2e per kWh

    // Department emission totals
    const deptMap: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      if (r.energySource !== 'Renewable Energy') {
        deptMap[r.department] = (deptMap[r.department] || 0) + r.carbon
      }
    })
    const deptPie = Object.keys(deptMap).map((dept, i) => {
      const colors = ['#D32F2F', '#F2B705', '#2E86AB', '#3FA34D', '#78909C']
      return {
        label: dept,
        value: deptMap[dept],
        color: colors[i % colors.length]
      }
    })

    // Energy source totals
    const sourceMap: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      if (r.energySource !== 'Renewable Energy') {
        sourceMap[r.energySource] = (sourceMap[r.energySource] || 0) + r.carbon
      }
    })
    const sourcePie = Object.keys(sourceMap).map((src, i) => {
      const colors = ['#3FA34D', '#F2B705', '#2E86AB', '#90A4AE']
      return {
        label: src,
        value: sourceMap[src],
        color: colors[i % colors.length]
      }
    })

    return {
      gross: grossCarbon,
      offset: offsetCarbon,
      net: netCarbon,
      intensity: carbonIntensity,
      deptPie,
      sourcePie
    }
  }, [companyRecords])

  // Carbon monthly trend
  const carbonMonthlyTrend = useMemo(() => {
    const monthlyMap: { [key: string]: number } = {}
    companyRecords.forEach(r => {
      const month = r.date.substring(0, 7)
      if (r.energySource === 'Renewable Energy') {
        // Offset is negative carbon
        monthlyMap[month] = (monthlyMap[month] || 0) - r.carbon
      } else {
        monthlyMap[month] = (monthlyMap[month] || 0) + r.carbon
      }
    })
    return Object.keys(monthlyMap).sort().map(month => ({
      label: month,
      value: Math.round(monthlyMap[month] / 1000) // in Tons
    })).slice(-6)
  }, [companyRecords])

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>🌳 Climate & Carbon Management</h2>
        <p>Examine greenhouse gas (GHG) Scope 1 and Scope 2 metrics. Verify corporate offset balances.</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Gross Carbon Emissions</span>
            <span className="kpi-number">{Math.round(totals.gross).toLocaleString()} kg</span>
            <span className="kpi-trend negative">Total Scope 1 + 2</span>
          </div>
          <div className="kpi-icon-wrapper" style={{ color: 'var(--danger)', background: 'rgba(211, 47, 47, 0.1)' }}>💨</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Green Offsets Saved</span>
            <span className="kpi-number">-{Math.round(totals.offset).toLocaleString()} kg</span>
            <span className="kpi-trend positive">Avoided Grid Burden</span>
          </div>
          <div className="kpi-icon-wrapper" style={{ color: 'var(--success)', background: 'rgba(56, 142, 60, 0.1)' }}>🌳</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Net Carbon Footprint</span>
            <span className="kpi-number">{Math.round(totals.net).toLocaleString()} kg</span>
            <span className="kpi-trend positive">Adjusted balance</span>
          </div>
          <div className="kpi-icon-wrapper" style={{ color: 'var(--leaf)', background: 'rgba(63, 163, 77, 0.1)' }}>🌍</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Carbon Intensity Index</span>
            <span className="kpi-number">{totals.intensity.toFixed(3)} kg/kWh</span>
            <span className="kpi-trend neutral">Per energy unit</span>
          </div>
          <div className="kpi-icon-wrapper" style={{ color: 'var(--amber)', background: 'rgba(242, 183, 5, 0.1)' }}>📊</div>
        </div>
      </div>

      <div className="chart-matrix">
        <div className="chart-card chart-card-full">
          <div className="chart-card-header">
            <h3>Net Monthly Carbon Trend (Tons CO₂e)</h3>
          </div>
          <AreaChart data={carbonMonthlyTrend} height={250} color="var(--danger)" />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Indirect GHG Emissions by Source</h3>
          </div>
          <DonutChart data={totals.sourcePie} height={250} />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>GHG Scope Outputs by Department</h3>
          </div>
          <PieChart data={totals.deptPie} height={250} />
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 8. ENERGY WASTAGE ANALYSIS
// =========================================================================
export const WastageTab: React.FC<{ companyRecords: CompanyRecord[] }> = ({ companyRecords }) => {
  const calculations = useMemo(() => {
    let wastedKwh = 0
    let totalCostWasted = 0
    let expectedKwhSum = 0
    let actualKwhSum = 0

    // Only Electricity tracks actual vs expected
    companyRecords.forEach(r => {
      if (r.energySource === 'Electricity' && r.details?.actualEnergy && r.details?.expectedEnergy) {
        const diff = r.details.actualEnergy - r.details.expectedEnergy
        expectedKwhSum += r.details.expectedEnergy
        actualKwhSum += r.details.actualEnergy
        if (diff > 0) {
          wastedKwh += diff
          totalCostWasted += (diff * (r.details.tariff || 0.15))
        }
      }
    })

    const effPct = actualKwhSum > 0 ? (expectedKwhSum / actualKwhSum) * 100 : 96
    const wastagePct = expectedKwhSum > 0 ? (wastedKwh / expectedKwhSum) * 100 : 4

    return {
      wastedKwh,
      lossCost: totalCostWasted,
      effPct,
      wastagePct
    }
  }, [companyRecords])

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>⚠️ Energy Wastage & Anomalies</h2>
        <p>Continuous monitoring comparing baseline expected power ratings to actual runtime grid feed.</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Excess Energy Wasted</span>
            <span className="kpi-number">{Math.round(calculations.wastedKwh).toLocaleString()} kWh</span>
            <span className="kpi-trend negative">Overload Leakage</span>
          </div>
          <div className="kpi-icon-wrapper" style={{ color: 'var(--danger)', background: 'rgba(211, 47, 47, 0.1)' }}><Icons.Wastage /></div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Operational Efficiency</span>
            <span className="kpi-number">{calculations.effPct.toFixed(1)}%</span>
            <span className="kpi-trend positive">Grid alignment</span>
          </div>
          <div className="kpi-icon-wrapper" style={{ color: 'var(--success)', background: 'rgba(56, 142, 60, 0.1)' }}>🎯</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Wastage Percentage</span>
            <span className="kpi-number">{calculations.wastagePct.toFixed(1)}%</span>
            <span className="kpi-trend neutral">Variance from base</span>
          </div>
          <div className="kpi-icon-wrapper" style={{ color: 'var(--amber)', background: 'rgba(242, 183, 5, 0.1)' }}>📈</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-details">
            <span className="kpi-title">Financial Leakage Loss</span>
            <span className="kpi-number">${Math.round(calculations.lossCost).toLocaleString()}</span>
            <span className="kpi-trend negative">Avoidable Cost</span>
          </div>
          <div className="kpi-icon-wrapper" style={{ color: 'var(--danger)', background: 'rgba(211, 47, 47, 0.1)' }}>💵</div>
        </div>
      </div>

      {/* ANOMALY SUGGESTIONS */}
      <div className="card">
        <h3>AI-Powered Energy Optimization Recommendations</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
          Identified variance spikes matched with engineering mitigation recommendations.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ padding: '16px', background: 'var(--mint)', borderLeft: '4px solid var(--danger)', borderRadius: '0 8px 8px 0' }}>
            <h4 style={{ margin: '0 0 6px 0', color: 'var(--forest)' }}>Production Motors - Power Sag Detected</h4>
            <p style={{ margin: '0', fontSize: '0.9rem' }}>
              <strong>Observation:</strong> Assembly Line Motorgroups are consuming 8.2% more than expected base. This represents mechanical friction or outdated winding.
              <br />
              <strong style={{ color: 'var(--leaf)' }}>Action:</strong> Retrofit high-wear motors with IE4 ultra-premium motors to save up to 12,000 kWh monthly.
            </p>
          </div>

          <div style={{ padding: '16px', background: 'var(--mint)', borderLeft: '4px solid var(--amber)', borderRadius: '0 8px 8px 0' }}>
            <h4 style={{ margin: '0 0 6px 0', color: 'var(--forest)' }}>Facilities HVAC Chiller Sequencing</h4>
            <p style={{ margin: '0', fontSize: '0.9rem' }}>
              <strong>Observation:</strong> HVAC units in administrative buildings showed consumption spikes during weekend hours (Sat/Sun 10:00 - 16:00).
              <br />
              <strong style={{ color: 'var(--leaf)' }}>Action:</strong> Program smart thermostat relays to lock out chillers outside Monday-Friday operational slots.
            </p>
          </div>

          <div style={{ padding: '16px', background: 'var(--mint)', borderLeft: '4px solid var(--leaf)', borderRadius: '0 8px 8px 0' }}>
            <h4 style={{ margin: '0 0 6px 0', color: 'var(--forest)' }}>Logistics Fleet Route Optimizer</h4>
            <p style={{ margin: '0', fontSize: '0.9rem' }}>
              <strong>Observation:</strong> Diesel consumption index per ton-km increased by 4.1% in Logistics.
              <br />
              <strong style={{ color: 'var(--leaf)' }}>Action:</strong> Consolidate delivery groups and enforce standard GPS routing protocols to minimize engine idle sags.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 9. COMPANY RECORDS DATABASE PAGE
// =========================================================================
export const RecordsTab: React.FC<{
  companyRecords: CompanyRecord[]
  onDeleteRecord: (id: string) => void
}> = ({ companyRecords, onDeleteRecord }) => {
  const [search, setSearch] = useState('')
  const [filterSource, setFilterSource] = useState('All')
  const [filterStatus, setFilterStatus] = useState('All')
  const [sortField, setSortField] = useState('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  // Search & Filter
  const filteredRecords = useMemo(() => {
    return companyRecords.filter(r => {
      const matchSearch = r.department.toLowerCase().includes(search.toLowerCase()) || 
                          r.energySource.toLowerCase().includes(search.toLowerCase())
      const matchSource = filterSource === 'All' || r.energySource === filterSource
      const matchStatus = filterStatus === 'All' || r.status === filterStatus
      return matchSearch && matchSource && matchStatus
    })
  }, [companyRecords, search, filterSource, filterStatus])

  // Sorting
  const sortedRecords = useMemo(() => {
    return [...filteredRecords].sort((a, b) => {
      let fieldA: any = a[sortField as keyof CompanyRecord]
      let fieldB: any = b[sortField as keyof CompanyRecord]

      if (typeof fieldA === 'string') {
        return sortOrder === 'asc' 
          ? fieldA.localeCompare(fieldB)
          : fieldB.localeCompare(fieldA)
      } else {
        // Numbers
        return sortOrder === 'asc'
          ? (fieldA || 0) - (fieldB || 0)
          : (fieldB || 0) - (fieldA || 0)
      }
    })
  }, [filteredRecords, sortField, sortOrder])

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(o => o === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('desc')
    }
  }

  // Export CSV
  const exportCSV = () => {
    const headers = ['Date', 'Department', 'Energy Source', 'Consumption', 'Carbon (kg)', 'Cost ($)', 'Efficiency (%)', 'Status']
    const rows = sortedRecords.map(r => [
      r.date,
      r.department,
      r.energySource,
      r.consumption,
      r.carbon,
      r.cost,
      r.efficiency,
      r.status
    ])

    const csvContent = "data:text/csv;charset=utf-8," + 
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `ecosphere_records_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // PDF Export
  const exportPDF = () => {
    window.print()
  }

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>📁 Company Resource Log Database</h2>
        <p>Inspect, filter, sort, and export the complete corporate sustainability database ledger.</p>
      </div>

      <div className="table-card">
        <div className="table-header-row">
          <div className="table-filters">
            <input 
              type="text" 
              placeholder="Search dept or source..."
              className="search-input"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            
            <select className="select-filter" value={filterSource} onChange={e => setFilterSource(e.target.value)}>
              <option value="All">All Sources</option>
              <option value="Electricity">Electricity</option>
              <option value="Fuel">Fuel</option>
              <option value="Natural Gas">Natural Gas</option>
              <option value="Renewable Energy">Renewables</option>
              <option value="Water">Water</option>
            </select>

            <select className="select-filter" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="All">All Status</option>
              <option value="Efficient">Efficient</option>
              <option value="Warning">Warning</option>
              <option value="Wastage">Wastage</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn secondary" onClick={exportCSV}>Export CSV</button>
            <button className="btn" onClick={exportPDF}>Export PDF</button>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="enterprise-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('date')}>Date {sortField === 'date' && (sortOrder === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('department')}>Department {sortField === 'department' && (sortOrder === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('energySource')}>Energy Source {sortField === 'energySource' && (sortOrder === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('consumption')}>Consumption {sortField === 'consumption' && (sortOrder === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('carbon')}>Carbon (kg) {sortField === 'carbon' && (sortOrder === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('cost')}>Cost ($) {sortField === 'cost' && (sortOrder === 'asc' ? '▲' : '▼')}</th>
                <th onClick={() => handleSort('efficiency')}>Efficiency {sortField === 'efficiency' && (sortOrder === 'asc' ? '▲' : '▼')}</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedRecords.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>{r.department}</td>
                  <td><strong>{r.energySource}</strong></td>
                  <td>{r.consumption.toLocaleString()}</td>
                  <td>{r.carbon.toLocaleString()}</td>
                  <td>${r.cost.toLocaleString()}</td>
                  <td>{r.efficiency}%</td>
                  <td>
                    <span className={`badge ${r.status.toLowerCase()}`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => onDeleteRecord(r.id)} 
                      style={{ background: 'none', border: 'none', color: 'var(--danger)', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {sortedRecords.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 10. REPORTS GENERATOR PAGE
// =========================================================================
export const ReportsTab: React.FC<{ companyRecords: CompanyRecord[] }> = ({ companyRecords }) => {
  const [reportType, setReportType] = useState('Annual')
  const [reportYear, setReportYear] = useState('2026')

  const reportData = useMemo(() => {
    // Filter records matching selected year
    const yrRecords = companyRecords.filter(r => r.date.startsWith(reportYear))

    let totalElec = 0
    let totalFuel = 0
    let totalGas = 0
    let totalWater = 0
    let totalRenew = 0
    
    let carbonElec = 0
    let carbonFuel = 0
    let carbonGas = 0
    let carbonWater = 0
    let carbonRenewOffset = 0

    let costElec = 0
    let costFuel = 0
    let costGas = 0
    let costWater = 0

    yrRecords.forEach(r => {
      if (r.energySource === 'Electricity') {
        totalElec += r.consumption
        carbonElec += r.carbon
        costElec += r.cost
      } else if (r.energySource === 'Fuel') {
        totalFuel += r.consumption
        carbonFuel += r.carbon
        costFuel += r.cost
      } else if (r.energySource === 'Natural Gas') {
        totalGas += r.consumption
        carbonGas += r.carbon
        costGas += r.cost
      } else if (r.energySource === 'Water') {
        totalWater += r.consumption
        carbonWater += r.carbon
        costWater += r.cost
      } else if (r.energySource === 'Renewable Energy') {
        totalRenew += r.consumption
        carbonRenewOffset += r.carbon
      }
    })

    const grossCarbon = carbonElec + carbonFuel + carbonGas + carbonWater
    const netCarbon = grossCarbon - carbonRenewOffset
    const totalCost = costElec + costFuel + costGas + costWater

    return {
      elec: { val: totalElec, co2: carbonElec, cost: costElec },
      fuel: { val: totalFuel, co2: carbonFuel, cost: costFuel },
      gas: { val: totalGas, co2: carbonGas, cost: costGas },
      water: { val: totalWater, co2: carbonWater, cost: costWater },
      renew: { val: totalRenew, offset: carbonRenewOffset },
      grossCarbon,
      netCarbon,
      totalCost
    }
  }, [companyRecords, reportYear])

  const exportExcelReport = () => {
    // Basic CSV formatted as spreadsheet columns
    const csvContent = "data:text/csv;charset=utf-8," + 
      `EcoSphere Sustainability Report,${reportYear} ${reportType} Review\n` +
      `Metric,Consumption,Carbon Emission (kg CO2e),Financial Utility Cost ($)\n` +
      `Grid Electricity,${reportData.elec.val} kWh,${reportData.elec.co2},${reportData.elec.cost}\n` +
      `Transport/Gen Fuel,${reportData.fuel.val} L,${reportData.fuel.co2},${reportData.fuel.cost}\n` +
      `Natural Gas / LPG,${reportData.gas.val} m3,${reportData.gas.co2},${reportData.gas.cost}\n` +
      `Municipal Water,${reportData.water.val} m3,${reportData.water.co2},${reportData.water.cost}\n` +
      `Renewable Solar/Wind Offset,${reportData.renew.val} kWh,-${reportData.renew.offset},0\n` +
      `Total Gross Carbon,,${reportData.grossCarbon},\n` +
      `Total Net Carbon Balance,,${reportData.netCarbon},\n` +
      `Total Corporate Cost,,,${reportData.totalCost}\n`
    
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `ecosphere_${reportType.toLowerCase()}_report_${reportYear}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>📄 Executive Sustainability Reports</h2>
        <p>Compile carbon profiles, Scope emissions, and resource billing into clean boardroom reports.</p>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h3>Report Parameters</h3>
        <div style={{ display: 'flex', gap: '20px', marginTop: '16px', flexWrap: 'wrap' }}>
          <div className="field" style={{ minWidth: '180px' }}>
            <label>Report Structure</label>
            <select value={reportType} onChange={e => setReportType(e.target.value)}>
              <option value="Annual">Annual Sustainability Report</option>
              <option value="Quarterly">Quarterly Energy Audit</option>
              <option value="Monthly">Monthly Carbon Scorecard</option>
            </select>
          </div>
          <div className="field" style={{ minWidth: '120px' }}>
            <label>Reporting Period Year</label>
            <select value={reportYear} onChange={e => setReportYear(e.target.value)}>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '10px', paddingBottom: '16px' }}>
            <button className="btn" onClick={() => window.print()}>Print / Save PDF</button>
            <button className="btn secondary" onClick={exportExcelReport}>Export Report Data (CSV)</button>
          </div>
        </div>
      </div>

      {/* REPORT PRINT CONTAINER */}
      <div className="card print-report-container" style={{ background: '#FFFFFF', color: '#111111', border: '2px solid #ddd', padding: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #1B4D3E', paddingBottom: '20px', marginBottom: '30px' }}>
          <div>
            <h1 style={{ color: '#1B4D3E', margin: '0' }}>EcoSphere Corporate Sustainability</h1>
            <p style={{ margin: '6px 0 0 0', color: '#555', fontSize: '0.9rem' }}>Scope 1 & Scope 2 Energy Audit Ledger</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontWeight: 'bold', display: 'block' }}>{reportType.toUpperCase()} REPORT</span>
            <span style={{ fontSize: '0.85rem' }}>Fiscal Period: {reportYear}</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
          <div style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: '#555', display: 'block', textTransform: 'uppercase' }}>Gross Carbon Footprint</span>
            <strong style={{ fontSize: '1.4rem' }}>{reportData.grossCarbon.toLocaleString()} kg CO₂e</strong>
          </div>
          <div style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: '#555', display: 'block', textTransform: 'uppercase' }}>On-Site Renewable Offset</span>
            <strong style={{ fontSize: '1.4rem', color: 'green' }}>-{reportData.renew.offset.toLocaleString()} kg CO₂</strong>
          </div>
          <div style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: '#555', display: 'block', textTransform: 'uppercase' }}>Total Consolidated Cost</span>
            <strong style={{ fontSize: '1.4rem' }}>${reportData.totalCost.toLocaleString()}</strong>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '40px' }}>
          <thead>
            <tr style={{ background: '#f5f5f5' }}>
              <th style={{ borderBottom: '1.5px solid #333', padding: '12px', textAlign: 'left' }}>Resource Component</th>
              <th style={{ borderBottom: '1.5px solid #333', padding: '12px', textAlign: 'right' }}>Annual Consumption</th>
              <th style={{ borderBottom: '1.5px solid #333', padding: '12px', textAlign: 'right' }}>GHG Emissions (kg CO₂e)</th>
              <th style={{ borderBottom: '1.5px solid #333', padding: '12px', textAlign: 'right' }}>Direct Charge ($)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px' }}><strong>Electricity Load</strong></td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>{reportData.elec.val.toLocaleString()} kWh</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>{reportData.elec.co2.toLocaleString()}</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>${reportData.elec.cost.toLocaleString()}</td>
            </tr>
            <tr>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px' }}><strong>Fuel Combustion</strong></td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>{reportData.fuel.val.toLocaleString()} Litres</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>{reportData.fuel.co2.toLocaleString()}</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>${reportData.fuel.cost.toLocaleString()}</td>
            </tr>
            <tr>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px' }}><strong>Natural Gas / LPG</strong></td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>{reportData.gas.val.toLocaleString()} m³ / kg</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>{reportData.gas.co2.toLocaleString()}</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>${reportData.gas.cost.toLocaleString()}</td>
            </tr>
            <tr>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px' }}><strong>Water Account</strong></td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>{reportData.water.val.toLocaleString()} m³</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>{reportData.water.co2.toLocaleString()}</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>${reportData.water.cost.toLocaleString()}</td>
            </tr>
            <tr style={{ background: '#fcfcfc', color: 'green' }}>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px' }}><strong>Renewable Injections</strong></td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>{reportData.renew.val.toLocaleString()} kWh</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>-{reportData.renew.offset.toLocaleString()}</td>
              <td style={{ borderBottom: '1px solid #ddd', padding: '12px', textAlign: 'right' }}>$0</td>
            </tr>
            <tr style={{ fontWeight: 'bold', background: '#f5f5f5' }}>
              <td style={{ padding: '12px' }}>Net Adjusted Totals</td>
              <td style={{ padding: '12px', textAlign: 'right' }}>—</td>
              <td style={{ padding: '12px', textAlign: 'right', color: '#D32F2F' }}>{reportData.netCarbon.toLocaleString()} kg CO₂e</td>
              <td style={{ padding: '12px', textAlign: 'right' }}>${reportData.totalCost.toLocaleString()}</td>
            </tr>
          </tbody>
        </table>

        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #ccc', paddingTop: '16px', fontSize: '0.8rem', color: '#777' }}>
          <span>EcoSphere Audit Protocol V2.1</span>
          <span>Approved by: Corporate Sustainability Council</span>
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 11. ADVANCED ANALYTICS PAGE
// =========================================================================
export const AnalyticsTab: React.FC<{ companyRecords: CompanyRecord[] }> = ({ companyRecords }) => {
  // Department-wise averages for Radar web
  const radarData = useMemo(() => {
    const depts = ['Production', 'R&D', 'Logistics', 'Administration', 'Facilities']
    const scoreMap: { [key: string]: { val: number; count: number } } = {}
    depts.forEach(d => { scoreMap[d] = { val: 0, count: 0 } })

    companyRecords.forEach(r => {
      if (scoreMap[r.department]) {
        scoreMap[r.department].val += r.efficiency
        scoreMap[r.department].count++
      }
    })

    return depts.map(d => {
      const avg = scoreMap[d].count > 0 ? (scoreMap[d].val / scoreMap[d].count) : 98
      // Map to 0-100 radar scaling
      return Math.round(Math.min(Math.max(avg, 70), 110) - 20)
    })
  }, [companyRecords])

  // Heatmap: Department vs. Months (6 months)
  const heatmapData = useMemo(() => {
    const depts = ['Production', 'R&D', 'Logistics', 'Administration', 'Facilities']
    const months = ['01', '02', '03', '04', '05', '06'] // 6 months
    const matrix = depts.map(() => months.map(() => 0))

    companyRecords.forEach(r => {
      const month = r.date.substring(5, 7) // MM
      const mIdx = months.indexOf(month)
      const rIdx = depts.indexOf(r.department)

      if (rIdx !== -1 && mIdx !== -1) {
        matrix[rIdx][mIdx] += Math.round(convertToKwh(r.energySource, r.consumption) / 1000) // MWh
      }
    })

    return {
      depts,
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      matrix
    }
  }, [companyRecords])

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>📊 Advanced Heatmaps & Radar Analytics</h2>
        <p>Inspect department sags, correlation indexes, and multi-variable operational efficiency radar spiderwebs.</p>
      </div>

      <div className="chart-matrix">
        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Departmental Audit Efficiency Scores (Radial Web)</h3>
          </div>
          <RadarChart
            labels={['Production', 'R&D', 'Logistics', 'Admin', 'Facilities']}
            data={radarData}
            height={260}
          />
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Monthly Load Density Matrix (MWh)</h3>
          </div>
          <HeatMap
            rows={heatmapData.depts}
            cols={heatmapData.months}
            data={heatmapData.matrix}
            height={260}
          />
        </div>
      </div>

      <div className="card">
        <h3>Industrial Resource Correlation Matrix</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
          Identified linkages between utility tariff variations, load density, and netScope offsets.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{ border: '1px solid var(--border-card)', padding: '16px', borderRadius: '10px' }}>
            <strong>Electricity vs Cost</strong>
            <h4 style={{ margin: '8px 0 0 0', color: 'var(--leaf)', fontSize: '1.4rem' }}>r = 0.99</h4>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Perfect Linear Tariff Lock</span>
          </div>

          <div style={{ border: '1px solid var(--border-card)', padding: '16px', borderRadius: '10px' }}>
            <strong>Electricity vs Carbon</strong>
            <h4 style={{ margin: '8px 0 0 0', color: 'var(--leaf)', fontSize: '1.4rem' }}>r = 0.96</h4>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>High Grid Factor Match</span>
          </div>

          <div style={{ border: '1px solid var(--border-card)', padding: '16px', borderRadius: '10px' }}>
            <strong>Renewable vs Net Footprint</strong>
            <h4 style={{ margin: '8px 0 0 0', color: 'var(--danger)', fontSize: '1.4rem' }}>r = -0.74</h4>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Inverse GHG Displacement Link</span>
          </div>

          <div style={{ border: '1px solid var(--border-card)', padding: '16px', borderRadius: '10px' }}>
            <strong>Water vs Waste Index</strong>
            <h4 style={{ margin: '8px 0 0 0', color: 'var(--leaf)', fontSize: '1.4rem' }}>r = 0.38</h4>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Moderate cooling tower leak lag</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// =========================================================================
// 12. SETTINGS PAGE
// =========================================================================
export const SettingsTab: React.FC<{
  emissionFactors: EmissionFactors
  onUpdateFactors: (f: EmissionFactors) => void
}> = ({ emissionFactors, onUpdateFactors }) => {
  const [theme, setTheme] = useState(() => {
    return document.documentElement.getAttribute('data-theme') || 'light'
  })
  
  const [factors, setFactors] = useState<EmissionFactors>({ ...emissionFactors })
  const [msg, setMsg] = useState('')

  const handleToggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', nextTheme)
    localStorage.setItem('ecosphere_theme', nextTheme)
    setTheme(nextTheme)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdateFactors(factors)
    setMsg('Emission coefficients successfully updated!')
    setTimeout(() => setMsg(''), 4000)
  }

  return (
    <div className="rise">
      <div className="tab-page-header">
        <h2>⚙️ System Constants & Coefficients</h2>
        <p>Reconfigure greenhouse gas calculation multipliers and interface settings.</p>
      </div>

      <div className="form-grid-two-col">
        <div className="card">
          <h3>Carbon Coefficients Settings</h3>
          <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
            <div className="field">
              <label>Grid Electricity Factor (kg CO₂/kWh)</label>
              <input 
                type="number" 
                step="0.001" 
                value={factors.electricity}
                onChange={e => setFactors({ ...factors, electricity: parseFloat(e.target.value) || 0 })}
                required 
              />
            </div>

            <div className="grid-2-col">
              <div className="field">
                <label>Diesel Factor (kg CO₂/L)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={factors.diesel}
                  onChange={e => setFactors({ ...factors, diesel: parseFloat(e.target.value) || 0 })}
                  required 
                />
              </div>
              <div className="field">
                <label>Petrol Factor (kg CO₂/L)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={factors.petrol}
                  onChange={e => setFactors({ ...factors, petrol: parseFloat(e.target.value) || 0 })}
                  required 
                />
              </div>
            </div>

            <div className="grid-2-col">
              <div className="field">
                <label>Natural Gas Factor (kg CO₂/m³)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={factors.naturalGas}
                  onChange={e => setFactors({ ...factors, naturalGas: parseFloat(e.target.value) || 0 })}
                  required 
                />
              </div>
              <div className="field">
                <label>LPG Factor (kg CO₂/kg)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={factors.lpg}
                  onChange={e => setFactors({ ...factors, lpg: parseFloat(e.target.value) || 0 })}
                  required 
                />
              </div>
            </div>

            <div className="field">
              <label>Municipal Water Indirect Factor (kg CO₂/m³)</label>
              <input 
                type="number" 
                step="0.01" 
                value={factors.water}
                onChange={e => setFactors({ ...factors, water: parseFloat(e.target.value) || 0 })}
                required 
              />
            </div>

            <button type="submit" className="btn" style={{ width: '100%' }}>Update Emission Factors</button>
            {msg && <p style={{ color: 'var(--leaf)', fontWeight: 'bold', textAlign: 'center', marginTop: '10px' }}>{msg}</p>}
          </form>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3>Visual Style Preferences</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Toggle color palettes and styling modes for screens, charts, and datagrids.
            </p>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'var(--mint)', borderRadius: '10px' }}>
              <div>
                <strong style={{ display: 'block', color: 'var(--forest)' }}>Interface Theme</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Switch between Dark and Light mode</span>
              </div>
              <button className="btn" onClick={handleToggleTheme} style={{ minWidth: '120px' }}>
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </button>
            </div>
          </div>
          
          <div style={{ borderTop: '1px solid var(--border-card)', paddingTop: '16px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            System configurations are stored locally in the browser configuration space.
          </div>
        </div>
      </div>
    </div>
  )
}
