import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import Logo from '../components/Logo'
import {
  Icons,
  OverviewTab,
  ElectricityTab,
  FuelTab,
  NaturalGasTab,
  RenewableTab,
  WaterTab,
  CarbonTab,
  WastageTab,
  RecordsTab,
  ReportsTab,
  AnalyticsTab,
  SettingsTab
} from './DashboardTabs'

const Dashboard: React.FC = () => {
  const { currentUser, logout } = useAuth()
  const { companyRecords, emissionFactors, addCompanyRecord, deleteCompanyRecord, updateEmissionFactors } = useData()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem('ecosphere_dashboard_active_tab') || 'dashboard'
  })

  // Synchronize active tab to local storage for page refresh persistence
  useEffect(() => {
    localStorage.setItem('ecosphere_dashboard_active_tab', activeTab)
  }, [activeTab])

  // Synchronize theme on load
  useEffect(() => {
    const savedTheme = localStorage.getItem('ecosphere_theme') || 'light'
    document.documentElement.setAttribute('data-theme', savedTheme)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <OverviewTab companyRecords={companyRecords} />
      case 'electricity':
        return (
          <ElectricityTab
            companyRecords={companyRecords}
            emissionFactors={emissionFactors}
            onAddRecord={addCompanyRecord}
          />
        )
      case 'fuel':
        return (
          <FuelTab
            companyRecords={companyRecords}
            emissionFactors={emissionFactors}
            onAddRecord={addCompanyRecord}
          />
        )
      case 'gas':
        return (
          <NaturalGasTab
            companyRecords={companyRecords}
            emissionFactors={emissionFactors}
            onAddRecord={addCompanyRecord}
          />
        )
      case 'renewable':
        return (
          <RenewableTab
            companyRecords={companyRecords}
            emissionFactors={emissionFactors}
            onAddRecord={addCompanyRecord}
          />
        )
      case 'water':
        return (
          <WaterTab
            companyRecords={companyRecords}
            emissionFactors={emissionFactors}
            onAddRecord={addCompanyRecord}
          />
        )
      case 'carbon':
        return <CarbonTab companyRecords={companyRecords} />
      case 'wastage':
        return <WastageTab companyRecords={companyRecords} />
      case 'records':
        return (
          <RecordsTab
            companyRecords={companyRecords}
            onDeleteRecord={deleteCompanyRecord}
          />
        )
      case 'reports':
        return <ReportsTab companyRecords={companyRecords} />
      case 'analytics':
        return <AnalyticsTab companyRecords={companyRecords} />
      case 'settings':
        return (
          <SettingsTab
            emissionFactors={emissionFactors}
            onUpdateFactors={updateEmissionFactors}
          />
        )
      default:
        return <OverviewTab companyRecords={companyRecords} />
    }
  }

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Executive Analytics'
      case 'electricity': return 'Electricity Feed Operations'
      case 'fuel': return 'Combustion Fuel Audits'
      case 'gas': return 'Natural Gas thermal Systems'
      case 'renewable': return 'On-site Renewables'
      case 'water': return 'Facility Water Systems'
      case 'carbon': return 'Scope GHG Emissions'
      case 'wastage': return 'Anomalies & Energy Wastage'
      case 'records': return 'Company Database Ledger'
      case 'reports': return 'Boardroom Reports compiles'
      case 'analytics': return 'Multivariate Advanced Analytics'
      case 'settings': return 'Multipliers & Coefficients'
      default: return 'Management Console'
    }
  }

  return (
    <div className="dashboard-container">
      {/* LEFT SIDEBAR NAVIGATION */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-header" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
          <Logo size={32} />
          <h2>EcoSphere</h2>
        </div>

        <div className="sidebar-menu">
          <div
            className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <Icons.Dashboard />
            <span>Dashboard</span>
          </div>

          <div className="menu-category">Energy Sources</div>

          <div
            className={`sidebar-item sidebar-sub-item ${activeTab === 'electricity' ? 'active' : ''}`}
            onClick={() => setActiveTab('electricity')}
          >
            <Icons.Electricity />
            <span>Electricity</span>
          </div>

          <div
            className={`sidebar-item sidebar-sub-item ${activeTab === 'fuel' ? 'active' : ''}`}
            onClick={() => setActiveTab('fuel')}
          >
            <Icons.Fuel />
            <span>Fuel Audits</span>
          </div>

          <div
            className={`sidebar-item sidebar-sub-item ${activeTab === 'gas' ? 'active' : ''}`}
            onClick={() => setActiveTab('gas')}
          >
            <Icons.Gas />
            <span>Natural Gas</span>
          </div>

          <div
            className={`sidebar-item sidebar-sub-item ${activeTab === 'renewable' ? 'active' : ''}`}
            onClick={() => setActiveTab('renewable')}
          >
            <Icons.Renewable />
            <span>Renewable Energy</span>
          </div>

          <div
            className={`sidebar-item sidebar-sub-item ${activeTab === 'water' ? 'active' : ''}`}
            onClick={() => setActiveTab('water')}
          >
            <Icons.Water />
            <span>Water Systems</span>
          </div>

          <div className="menu-category">Audit & Reports</div>

          <div
            className={`sidebar-item ${activeTab === 'carbon' ? 'active' : ''}`}
            onClick={() => setActiveTab('carbon')}
          >
            <Icons.Carbon />
            <span>Scope Carbon</span>
          </div>

          <div
            className={`sidebar-item ${activeTab === 'wastage' ? 'active' : ''}`}
            onClick={() => setActiveTab('wastage')}
          >
            <Icons.Wastage />
            <span>Energy Wastage</span>
          </div>

          <div
            className={`sidebar-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <Icons.Analytics />
            <span>Advanced Analytics</span>
          </div>

          <div className="menu-category">Company Ledger</div>

          <div
            className={`sidebar-item ${activeTab === 'records' ? 'active' : ''}`}
            onClick={() => setActiveTab('records')}
          >
            <Icons.Records />
            <span>Company Records</span>
          </div>

          <div
            className={`sidebar-item ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            <Icons.Reports />
            <span>Reports Ledger</span>
          </div>

          <div
            className={`sidebar-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <Icons.Settings />
            <span>System Settings</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{currentUser?.name}</span>
            <span className="sidebar-user-role">{currentUser?.role}</span>
          </div>
          <button
            className="btn secondary"
            onClick={handleLogout}
            style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px' }}
          >
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN DATA VIEW PANEL */}
      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="topbar-title">
            <h1 style={{ fontSize: '1.25rem' }}>{getTabTitle()}</h1>
          </div>
          <div className="topbar-actions">
            {currentUser?.role === 'admin' && (
              <button
                className="btn secondary"
                onClick={() => navigate('/admin')}
                style={{ padding: '8px 16px', fontSize: '0.85rem', borderRadius: '8px' }}
              >
                Admin Panel
              </button>
            )}
            <button
              className="btn"
              onClick={() => navigate('/')}
              style={{ padding: '8px 16px', fontSize: '0.85rem', borderRadius: '8px' }}
            >
              Back to Home
            </button>
          </div>
        </header>

        <div className="dashboard-content-area">
          {renderTabContent()}
        </div>
      </main>
    </div>
  )
}

export default Dashboard
