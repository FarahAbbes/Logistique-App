import React, { useEffect, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  TrendingUp, 
  Truck, 
  BarChart3, 
  Calendar, 
  Activity,
  Target,
  Users,
  Package
} from "lucide-react";

const TrafficDashboard = () => {
  // Récupération des données depuis Redux
  const { allDataComs } = useSelector((state) => state.dataCom);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Calcul des données à partir des données réelles
  const calculatedData = useMemo(() => {
    if (!allDataComs || allDataComs.length === 0) {
      return {
        trafficData: [],
        provenanceData: [],
        kpiData: {
          totalBookings: 0,
          monthlyAverage: 0,
          peakMonth: "N/A",
          growthRate: 0
        }
      };
    }

    // Filtrer par année sélectionnée
    const yearData = allDataComs.filter(item => {
      const bookingDate = new Date(item.bookingDate);
      return bookingDate.getFullYear() === selectedYear;
    });

    // Calculer les données mensuelles
    const monthlyData = {};
    const months = [
      "Jan", "Fév", "Mar", "Avr", "Mai", "Jun",
      "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"
    ];

    // Initialiser tous les mois à 0
    months.forEach((month, index) => {
      monthlyData[index] = {
        month: month,
        bookings: 0,
        monthNumber: index + 1
      };
    });

    // Compter les bookings par mois
    yearData.forEach(item => {
      if (item.bookingDate) {
        const month = new Date(item.bookingDate).getMonth();
        monthlyData[month].bookings++;
      }
    });

    const trafficData = Object.values(monthlyData);

    // Calculer les données de provenance
    const provenanceCount = {};
    yearData.forEach(item => {
      if (item.provenence) {
        const provenance = item.provenence;
        provenanceCount[provenance] = (provenanceCount[provenance] || 0) + 1;
      }
    });

    const provenanceData = Object.entries(provenanceCount)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6); // Top 6 provenances

    // Calculer les KPIs
    const totalBookings = yearData.length;
    const monthlyAverage = Math.round(totalBookings / 12);
    
    // Trouver le mois de pic
    const peakMonthData = trafficData.reduce((max, current) => 
      current.bookings > max.bookings ? current : max
    );
    const peakMonth = peakMonthData.month;

    // Calculer le taux de croissance (simulation basée sur les données actuelles)
    const currentMonthBookings = trafficData[new Date().getMonth()].bookings;
    const previousMonthBookings = trafficData[new Date().getMonth() - 1]?.bookings || 1;
    const growthRate = previousMonthBookings > 0 
      ? Math.round(((currentMonthBookings - previousMonthBookings) / previousMonthBookings) * 100)
      : 0;

    return {
      trafficData,
      provenanceData,
      kpiData: {
        totalBookings,
        monthlyAverage,
        peakMonth,
        growthRate
      }
    };
  }, [allDataComs, selectedYear]);

  const { trafficData, provenanceData, kpiData } = calculatedData;

  const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];
  
  // Calcul des années disponibles
  const availableYears = useMemo(() => {
    if (!allDataComs || allDataComs.length === 0) return [new Date().getFullYear()];
    
    const years = [...new Set(allDataComs
      .filter(item => item.bookingDate)
      .map(item => new Date(item.bookingDate).getFullYear())
    )].sort((a, b) => b - a);
    
    return years.length > 0 ? years : [new Date().getFullYear()];
  }, [allDataComs]);

  // Calcul des statistiques avancées
  const maxBookings = trafficData.length > 0 ? Math.max(...trafficData.map(d => d.bookings)) : 0;
  const minBookings = trafficData.length > 0 ? Math.min(...trafficData.map(d => d.bookings)) : 0;
  const averageBookings = trafficData.length > 0 
    ? Math.round(trafficData.reduce((sum, d) => sum + d.bookings, 0) / trafficData.length)
    : 0;

  const styles = `
    .dashboard-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #f8fafc 0%, #e0f2fe 50%, #e0e7ff 100%);
    }

    .header {
      background: white;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      border-bottom: 1px solid #f3f4f6;
    }

    .header-content {
      max-width: 80rem;
      margin: 0 auto;
      padding: 2rem 1.5rem;
    }

    .header-flex {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .logo {
      width: 4rem;
      height: 4rem;
      background: linear-gradient(135deg, #3b82f6 0%, #4f46e5 100%);
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    }

    .logo svg {
      width: 2rem;
      height: 2rem;
      color: white;
    }

    .header-title {
      font-size: 1.875rem;
      font-weight: 700;
      background: linear-gradient(135deg, #1f2937 0%, #4b5563 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 0.25rem;
    }

    .header-subtitle {
      color: #4b5563;
      margin-top: 0.25rem;
    }

    .year-selector {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .year-label {
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
    }

    .year-select {
      padding: 0.5rem 1rem;
      background: white;
      border: 2px solid #e5e7eb;
      border-radius: 0.75rem;
      box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
      transition: all 0.2s;
    }

    .year-select:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .main-content {
      max-width: 80rem;
      margin: 0 auto;
      padding: 2rem 1.5rem;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .kpi-card {
      background: white;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      border: 1px solid #f3f4f6;
      transition: all 0.3s;
    }

    .kpi-card:hover {
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
      transform: translateY(-4px);
    }

    .kpi-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
    }

    .kpi-icon {
      width: 3rem;
      height: 3rem;
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .kpi-icon svg {
      width: 1.5rem;
      height: 1.5rem;
      color: white;
    }

    .kpi-icon.blue {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    }

    .kpi-icon.purple {
      background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
    }

    .kpi-icon.green {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    }

    .kpi-icon.orange {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    }

    .kpi-badge {
      font-size: 0.75rem;
      font-weight: 500;
      padding: 0.25rem 0.5rem;
      border-radius: 9999px;
    }

    .kpi-badge.green {
      color: #059669;
      background-color: #ecfdf5;
    }

    .kpi-badge.red {
      color: #dc2626;
      background-color: #fef2f2;
    }

    .kpi-badge.blue {
      color: #2563eb;
      background-color: #eff6ff;
    }

    .kpi-badge.orange {
      color: #d97706;
      background-color: #fef3c7;
    }

    .kpi-label {
      color: #4b5563;
      font-size: 0.875rem;
      font-weight: 500;
      margin-bottom: 0.25rem;
    }

    .kpi-value {
      font-size: 1.875rem;
      font-weight: 700;
      color: #1f2937;
      margin-bottom: 0.25rem;
    }

    .kpi-meta {
      font-size: 0.75rem;
      color: #6b7280;
    }

    .chart-container {
      background: white;
      border-radius: 1rem;
      padding: 2rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      border: 1px solid #f3f4f6;
      margin-bottom: 2rem;
    }

    .chart-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1.5rem;
    }

    .chart-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1f2937;
      margin-bottom: 0.5rem;
    }

    .chart-subtitle {
      color: #4b5563;
    }

    .chart-wrapper {
      height: 24rem;
    }

    .secondary-charts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stats-card {
      background: white;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      border: 1px solid #f3f4f6;
    }

    .stats-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .stats-icon {
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stats-icon svg {
      width: 1.25rem;
      height: 1.25rem;
    }

    .stats-icon.blue {
      background-color: #dbeafe;
      color: #2563eb;
    }

    .stats-icon.green {
      background-color: #dcfce7;
      color: #16a34a;
    }

    .stats-icon.purple {
      background-color: #f3e8ff;
      color: #9333ea;
    }

    .stats-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1f2937;
    }

    .stats-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .stats-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .stats-label {
      color: #4b5563;
    }

    .stats-value {
      font-weight: 600;
      color: #1f2937;
    }

    .stats-value.green {
      color: #16a34a;
    }

    .progress-bar {
      width: 100%;
      background-color: #e5e7eb;
      border-radius: 9999px;
      height: 0.5rem;
    }

    .progress-fill {
      background-color: #10b981;
      height: 0.5rem;
      border-radius: 9999px;
      transition: all 0.3s;
    }

    .no-data {
      text-align: center;
      padding: 3rem;
      color: #6b7280;
    }

    .no-data-icon {
      width: 4rem;
      height: 4rem;
      margin: 0 auto 1rem;
      color: #d1d5db;
    }
  `;

  if (!allDataComs || allDataComs.length === 0) {
    return (
      <>
        <style>{styles}</style>
        <div className="dashboard-container">
          <div className="header">
            <div className="header-content">
              <div className="header-flex">
                <div className="header-left">
                  <div className="logo">
                    <Package />
                  </div>
                  <div>
                    <h1 className="header-title">Dashboard Trafic Groupage</h1>
                    <p className="header-subtitle">Analyse des performances • Service Manager</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="main-content">
            <div className="chart-container">
              <div className="no-data">
                <Package className="no-data-icon" />
                <h3>Aucune donnée disponible</h3>
                <p>Veuillez ajouter des données DataCom pour voir les statistiques.</p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="dashboard-container">
        {/* Header */}
        <div className="header">
          <div className="header-content">
            <div className="header-flex">
              <div className="header-left">
                <div className="logo">
                  <Package />
                </div>
                <div>
                  <h1 className="header-title">Dashboard Trafic Groupage</h1>
                  <p className="header-subtitle">Analyse des performances • Service Manager</p>
                </div>
              </div>
              
              <div className="year-selector">
                <label className="year-label">Année</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="year-select"
                >
                  {availableYears.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="main-content">
          {/* KPI Cards */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-header">
                <div className="kpi-icon blue">
                  <Truck />
                </div>
                <span className={`kpi-badge ${kpiData.growthRate >= 0 ? 'green' : 'red'}`}>
                  {kpiData.growthRate >= 0 ? '+' : ''}{kpiData.growthRate}%
                </span>
              </div>
              <h3 className="kpi-label">Total Bookings</h3>
              <p className="kpi-value">{kpiData.totalBookings.toLocaleString()}</p>
              <p className="kpi-meta">Année {selectedYear}</p>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <div className="kpi-icon purple">
                  <BarChart3 />
                </div>
                <span className="kpi-badge blue">Moyenne</span>
              </div>
              <h3 className="kpi-label">Moyenne Mensuelle</h3>
              <p className="kpi-value">{kpiData.monthlyAverage}</p>
              <p className="kpi-meta">Bookings par mois</p>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <div className="kpi-icon green">
                  <Calendar />
                </div>
                <span className="kpi-badge orange">Peak</span>
              </div>
              <h3 className="kpi-label">Mois de Pic</h3>
              <p className="kpi-value">{kpiData.peakMonth}</p>
              <p className="kpi-meta">{maxBookings} bookings</p>
            </div>

            <div className="kpi-card">
              <div className="kpi-header">
                <div className="kpi-icon orange">
                  <TrendingUp />
                </div>
                <span className="kpi-badge blue">Évolution</span>
              </div>
              <h3 className="kpi-label">Croissance Mensuelle</h3>
              <p className="kpi-value">
                {kpiData.growthRate > 0 ? '+' : ''}{kpiData.growthRate}%
              </p>
              <p className="kpi-meta">vs mois précédent</p>
            </div>
          </div>

          {/* Graphique principal */}
          <div className="chart-container">
            <div className="chart-header">
              <div>
                <h2 className="chart-title">Évolution du Trafic Mensuel</h2>
                <p className="chart-subtitle">Nombre de bookings par mois • {selectedYear}</p>
              </div>
            </div>
            
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <defs>
                    <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6b7280', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#6b7280', fontSize: 12 }}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bookings"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    fill="url(#colorBookings)"
                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 6 }}
                    activeDot={{ r: 8, stroke: '#3b82f6', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Graphiques secondaires */}
          <div className="secondary-charts">
            <div className="chart-container">
              <h3 className="chart-title">Comparaison Mensuelle</h3>
              <div className="chart-wrapper" style={{height: '20rem'}}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trafficData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#6b7280', fontSize: 12 }}
                    />
                    <Tooltip />
                    <Bar 
                      dataKey="bookings" 
                      fill="#8b5cf6"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {provenanceData.length > 0 && (
              <div className="chart-container">
                <h3 className="chart-title">Répartition par Provenance</h3>
                <div className="chart-wrapper" style={{height: '20rem'}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={provenanceData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {provenanceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Statistiques détaillées */}
          <div className="stats-grid">
            <div className="stats-card">
              <div className="stats-header">
                <div className="stats-icon blue">
                  <Activity />
                </div>
                <h4 className="stats-title">Performance</h4>
              </div>
              <div className="stats-list">
                <div className="stats-item">
                  <span className="stats-label">Maximum</span>
                  <span className="stats-value">{maxBookings}</span>
                </div>
                <div className="stats-item">
                  <span className="stats-label">Minimum</span>
                  <span className="stats-value">{minBookings}</span>
                </div>
                <div className="stats-item">
                  <span className="stats-label">Moyenne</span>
                  <span className="stats-value">{averageBookings}</span>
                </div>
              </div>
            </div>

            <div className="stats-card">
              <div className="stats-header">
                <div className="stats-icon green">
                  <Target />
                </div>
                <h4 className="stats-title">Objectifs</h4>
              </div>
              <div className="stats-list">
                <div className="stats-item">
                  <span className="stats-label">Objectif mensuel</span>
                  <span className="stats-value">100</span>
                </div>
                <div className="stats-item">
                  <span className="stats-label">Réalisé</span>
                  <span className="stats-value green">{Math.round((averageBookings/100)*100)}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{width: `${Math.min((averageBookings/100)*100, 100)}%`}}
                  ></div>
                </div>
              </div>
            </div>

            {provenanceData.length > 0 && (
              <div className="stats-card">
                <div className="stats-header">
                  <div className="stats-icon purple">
                    <Users />
                  </div>
                  <h4 className="stats-title">Top Provenance</h4>
                </div>
                <div className="stats-list">
                  {provenanceData.slice(0, 3).map((item, index) => (
                    <div key={index} className="stats-item">
                      <span className="stats-label">{item.name}</span>
                      <span className="stats-value">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default TrafficDashboard;