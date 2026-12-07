import React, { createContext, useContext, useEffect, useState } from 'react'

export interface EcoItem {
  id: string
  title: string
  description: string
  category: string
  updatedAt: string
}

export interface LogEntry {
  id: string
  action: 'create' | 'update' | 'delete'
  itemTitle: string
  actor: string
  timestamp: string
}

export interface CarbonRecord {
  id: string
  user: string
  transportKm: number
  electricityKwh: number
  dietType: string
  wasteKg: number
  total: number
  timestamp: string
}

export interface CompanyRecord {
  id: string
  date: string // YYYY-MM-DD
  department: string
  energySource: 'Electricity' | 'Fuel' | 'Natural Gas' | 'Renewable Energy' | 'Water'
  consumption: number // units (kWh, L, m³, or L for Water)
  carbon: number // kg CO2e
  cost: number // $
  efficiency: number // %
  status: 'Efficient' | 'Warning' | 'Wastage'
  details: {
    machineName?: string
    powerRating?: number
    numMachines?: number
    operatingHours?: number
    workingDays?: number
    tariff?: number

    fuelType?: string // Diesel, Petrol, Biofuel
    pricePerLitre?: number
    vehicleName?: string

    gasType?: string // Natural Gas, LPG
    price?: number

    solarGenerated?: number
    windGenerated?: number
    renewablePct?: number
    carbonOffset?: number
    netEnergySaved?: number

    purpose?: string // Cooling, Process, Domestic

    expectedEnergy?: number
    actualEnergy?: number
    wastagePct?: number
    lossCost?: number
  }
  user: string
}

export interface EmissionFactors {
  electricity: number
  diesel: number
  petrol: number
  naturalGas: number
  lpg: number
  water: number
}

interface DataContextValue {
  items: EcoItem[]
  logs: LogEntry[]
  carbonRecords: CarbonRecord[]
  companyRecords: CompanyRecord[]
  emissionFactors: EmissionFactors
  addItem: (title: string, description: string, category: string, actor: string) => void
  updateItem: (id: string, title: string, description: string, category: string, actor: string) => void
  deleteItem: (id: string, actor: string) => void
  addCarbonRecord: (rec: Omit<CarbonRecord, 'id' | 'timestamp'>) => void
  
  // Company records functions
  addCompanyRecord: (rec: Omit<CompanyRecord, 'id'>) => void
  updateCompanyRecord: (id: string, rec: Partial<CompanyRecord>) => void
  deleteCompanyRecord: (id: string) => void
  updateEmissionFactors: (factors: EmissionFactors) => void
}

const ITEMS_KEY = 'ecosphere_items'
const LOGS_KEY = 'ecosphere_logs'
const CARBON_KEY = 'ecosphere_carbon'
const COMPANY_RECORDS_KEY = 'ecosphere_company_records'
const FACTORS_KEY = 'ecosphere_emission_factors'

const seedItems: EcoItem[] = [
  { id: 'i1', title: 'Community Tree Drive', description: 'Volunteers planted 500 saplings across 3 neighborhoods this quarter.', category: 'Initiative', updatedAt: new Date().toISOString() },
  { id: 'i2', title: 'Solar Rollout', description: 'Rooftop solar installed on 12 partner buildings, offsetting 40 tons of CO2/year.', category: 'Energy', updatedAt: new Date().toISOString() },
  { id: 'i3', title: 'Zero-Waste Challenge', description: 'A 30-day challenge helping households cut landfill waste by half.', category: 'Waste', updatedAt: new Date().toISOString() },
]

const defaultFactors: EmissionFactors = {
  electricity: 0.82,
  diesel: 2.68,
  petrol: 2.31,
  naturalGas: 1.9,
  lpg: 3.0,
  water: 0.34
}

// Helper to generate 12 months of realistic data
const generateSeedCompanyRecords = (): CompanyRecord[] => {
  const records: CompanyRecord[] = []
  const departments = ['Production', 'R&D', 'Logistics', 'Administration', 'Facilities']
  const now = new Date()
  
  // Create records for the last 12 months
  for (let i = 11; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 15)
    const dateStr = date.toISOString().split('T')[0]
    const yearMonth = dateStr.substring(0, 7) // YYYY-MM
    
    departments.forEach(dept => {
      // 1. Electricity Records
      let baseKwh = 0
      let machinesCount = 0
      let name = ''
      
      if (dept === 'Production') {
        baseKwh = 42000 + Math.sin(i) * 5000
        machinesCount = 12
        name = 'Assembly Line Motorgroup'
      } else if (dept === 'Facilities') {
        baseKwh = 18000 + Math.cos(i) * 2000
        machinesCount = 6
        name = 'HVAC Chillers Main'
      } else if (dept === 'R&D') {
        baseKwh = 10000 + Math.sin(i * 1.5) * 1500
        machinesCount = 4
        name = 'Server Test Racks'
      } else if (dept === 'Logistics') {
        baseKwh = 6000
        machinesCount = 2
        name = 'Depot Conveyors'
      } else {
        baseKwh = 4000
        machinesCount = 3
        name = 'Office HVAC & Lighting'
      }
      
      // Make it slightly random
      const actualKwh = baseKwh * (0.95 + Math.random() * 0.15)
      const expectedKwh = baseKwh
      const elecTariff = 0.15 // $0.15 per kWh
      const elecCost = actualKwh * elecTariff
      const elecCarbon = actualKwh * defaultFactors.electricity
      const elecEff = (expectedKwh / actualKwh) * 100
      const elecStatus: 'Efficient' | 'Warning' | 'Wastage' = elecEff > 102 ? 'Efficient' : elecEff < 95 ? 'Wastage' : 'Warning'
      
      records.push({
        id: `seed-elec-${yearMonth}-${dept}`,
        date: dateStr,
        department: dept,
        energySource: 'Electricity',
        consumption: Math.round(actualKwh),
        carbon: Math.round(elecCarbon),
        cost: Math.round(elecCost),
        efficiency: Math.round(elecEff),
        status: elecStatus,
        details: {
          machineName: name,
          powerRating: Math.round(baseKwh / (machinesCount * 8 * 22)), // approximate rating
          numMachines: machinesCount,
          operatingHours: 8,
          workingDays: 22,
          tariff: elecTariff,
          expectedEnergy: Math.round(expectedKwh),
          actualEnergy: Math.round(actualKwh),
          wastagePct: Math.max(0, Math.round(((actualKwh - expectedKwh) / expectedKwh) * 100)),
          lossCost: Math.max(0, Math.round((actualKwh - expectedKwh) * elecTariff))
        },
        user: 'Root Admin'
      })

      // 2. Fuel Records (Logistics and Facilities mainly)
      if (dept === 'Logistics') {
        const litres = 4000 + Math.sin(i) * 600 + Math.random() * 200
        const price = 1.45
        const cost = litres * price
        const carbon = litres * defaultFactors.diesel
        records.push({
          id: `seed-fuel-${yearMonth}-${dept}`,
          date: dateStr,
          department: dept,
          energySource: 'Fuel',
          consumption: Math.round(litres),
          carbon: Math.round(carbon),
          cost: Math.round(cost),
          efficiency: 98,
          status: 'Warning',
          details: {
            fuelType: 'Diesel',
            pricePerLitre: price,
            vehicleName: 'Delivery Fleet Group A'
          },
          user: 'Root Admin'
        })
      } else if (dept === 'Facilities') {
        const litres = 800 + Math.cos(i) * 100 + Math.random() * 50
        const price = 1.45
        const cost = litres * price
        const carbon = litres * defaultFactors.diesel
        records.push({
          id: `seed-fuel-${yearMonth}-${dept}`,
          date: dateStr,
          department: dept,
          energySource: 'Fuel',
          consumption: Math.round(litres),
          carbon: Math.round(carbon),
          cost: Math.round(cost),
          efficiency: 101,
          status: 'Efficient',
          details: {
            fuelType: 'Diesel',
            pricePerLitre: price,
            vehicleName: 'Back-up Generator G1'
          },
          user: 'Root Admin'
        })
      }

      // 3. Natural Gas (Production and Facilities)
      if (dept === 'Production') {
        const m3 = 6000 + Math.sin(i * 0.8) * 800 + Math.random() * 300
        const price = 0.55
        const cost = m3 * price
        const carbon = m3 * defaultFactors.naturalGas
        records.push({
          id: `seed-gas-${yearMonth}-${dept}`,
          date: dateStr,
          department: dept,
          energySource: 'Natural Gas',
          consumption: Math.round(m3),
          carbon: Math.round(carbon),
          cost: Math.round(cost),
          efficiency: 100,
          status: 'Warning',
          details: {
            gasType: 'Natural Gas',
            price: price
          },
          user: 'Root Admin'
        })
      }

      // 4. Renewable Energy (Facilities solar panel)
      if (dept === 'Facilities') {
        const kwh = 12000 + Math.cos(i - 4) * 3000 + Math.random() * 500 // peaks in summer (which is shifted by i - 4)
        const cost = 0 // renewable is free
        const carbonOffset = kwh * defaultFactors.electricity
        records.push({
          id: `seed-renew-${yearMonth}-${dept}`,
          date: dateStr,
          department: dept,
          energySource: 'Renewable Energy',
          consumption: Math.round(kwh),
          carbon: Math.round(carbonOffset),
          cost: Math.round(cost),
          efficiency: 100,
          status: 'Efficient',
          details: {
            solarGenerated: Math.round(kwh * 0.7),
            windGenerated: Math.round(kwh * 0.3),
            netEnergySaved: Math.round(kwh),
            renewablePct: 100
          },
          user: 'Root Admin'
        })
      }

      // 5. Water Consumption
      if (dept === 'Production' || dept === 'Facilities' || dept === 'Administration') {
        const m3 = (dept === 'Production' ? 800 : dept === 'Facilities' ? 300 : 100) * (0.9 + Math.random() * 0.2)
        const price = 2.20 // $2.20 per m3
        const cost = m3 * price
        const carbon = m3 * defaultFactors.water
        records.push({
          id: `seed-water-${yearMonth}-${dept}`,
          date: dateStr,
          department: dept,
          energySource: 'Water',
          consumption: Math.round(m3),
          carbon: Math.round(carbon),
          cost: Math.round(cost),
          efficiency: 95,
          status: 'Warning',
          details: {
            purpose: dept === 'Production' ? 'Cooling Tower' : dept === 'Facilities' ? 'Landscaping' : 'Sanitation'
          },
          user: 'Root Admin'
        })
      }
    })
  }
  return records
}

const DataContext = createContext<DataContextValue | undefined>(undefined)

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<EcoItem[]>(() => {
    const raw = localStorage.getItem(ITEMS_KEY)
    return raw ? JSON.parse(raw) : seedItems
  })
  const [logs, setLogs] = useState<LogEntry[]>(() => {
    const raw = localStorage.getItem(LOGS_KEY)
    return raw ? JSON.parse(raw) : []
  })
  const [carbonRecords, setCarbonRecords] = useState<CarbonRecord[]>(() => {
    const raw = localStorage.getItem(CARBON_KEY)
    return raw ? JSON.parse(raw) : []
  })
  
  // New States
  const [companyRecords, setCompanyRecords] = useState<CompanyRecord[]>(() => {
    const raw = localStorage.getItem(COMPANY_RECORDS_KEY)
    return raw ? JSON.parse(raw) : generateSeedCompanyRecords()
  })
  const [emissionFactors, setEmissionFactors] = useState<EmissionFactors>(() => {
    const raw = localStorage.getItem(FACTORS_KEY)
    return raw ? JSON.parse(raw) : defaultFactors
  })

  useEffect(() => localStorage.setItem(ITEMS_KEY, JSON.stringify(items)), [items])
  useEffect(() => localStorage.setItem(LOGS_KEY, JSON.stringify(logs)), [logs])
  useEffect(() => localStorage.setItem(CARBON_KEY, JSON.stringify(carbonRecords)), [carbonRecords])
  useEffect(() => localStorage.setItem(COMPANY_RECORDS_KEY, JSON.stringify(companyRecords)), [companyRecords])
  useEffect(() => localStorage.setItem(FACTORS_KEY, JSON.stringify(emissionFactors)), [emissionFactors])

  const pushLog = (action: LogEntry['action'], itemTitle: string, actor: string) => {
    setLogs((prev) => [
      { id: `l-${Date.now()}`, action, itemTitle, actor, timestamp: new Date().toISOString() },
      ...prev,
    ].slice(0, 100))
  }

  const addItem: DataContextValue['addItem'] = (title, description, category, actor) => {
    const newItem: EcoItem = {
      id: `i-${Date.now()}`,
      title,
      description,
      category,
      updatedAt: new Date().toISOString(),
    }
    setItems((prev) => [newItem, ...prev])
    pushLog('create', title, actor)
  }

  const updateItem: DataContextValue['updateItem'] = (id, title, description, category, actor) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, title, description, category, updatedAt: new Date().toISOString() } : it)),
    )
    pushLog('update', title, actor)
  }

  const deleteItem: DataContextValue['deleteItem'] = (id, actor) => {
    const target = items.find((i) => i.id === id)
    setItems((prev) => prev.filter((it) => it.id !== id))
    pushLog('delete', target?.title || 'Unknown item', actor)
  }

  const addCarbonRecord: DataContextValue['addCarbonRecord'] = (rec) => {
    setCarbonRecords((prev) => [
      { ...rec, id: `c-${Date.now()}`, timestamp: new Date().toISOString() },
      ...prev,
    ].slice(0, 50))
  }

  // Company records functions
  const addCompanyRecord = (rec: Omit<CompanyRecord, 'id'>) => {
    const newRec: CompanyRecord = {
      ...rec,
      id: `company-rec-${Date.now()}`
    }
    setCompanyRecords(prev => [newRec, ...prev])
    pushLog('create', `${rec.energySource} record for ${rec.department}`, rec.user)
  }

  const updateCompanyRecord = (id: string, rec: Partial<CompanyRecord>) => {
    setCompanyRecords(prev =>
      prev.map(r => (r.id === id ? { ...r, ...rec, details: { ...r.details, ...rec.details } } as CompanyRecord : r))
    )
    const found = companyRecords.find(r => r.id === id)
    if (found) {
      pushLog('update', `${found.energySource} record for ${found.department}`, found.user)
    }
  }

  const deleteCompanyRecord = (id: string) => {
    const found = companyRecords.find(r => r.id === id)
    setCompanyRecords(prev => prev.filter(r => r.id !== id))
    if (found) {
      pushLog('delete', `${found.energySource} record for ${found.department}`, found.user)
    }
  }

  const updateEmissionFactors = (factors: EmissionFactors) => {
    setEmissionFactors(factors)
  }

  return (
    <DataContext.Provider value={{
      items, logs, carbonRecords, companyRecords, emissionFactors,
      addItem, updateItem, deleteItem, addCarbonRecord,
      addCompanyRecord, updateCompanyRecord, deleteCompanyRecord, updateEmissionFactors
    }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
