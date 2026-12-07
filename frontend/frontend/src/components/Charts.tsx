import React, { useState } from 'react'

// ==========================================
// 1. LINE CHART & AREA CHART
// ==========================================
interface DataPoint {
  label: string
  value: number
}

interface LineChartProps {
  data: DataPoint[]
  height?: number
  color?: string
  isArea?: boolean
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  height = 240,
  color = 'var(--leaf)',
  isArea = false
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  
  if (!data || data.length === 0) return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Data Available</div>

  const padding = 40
  const chartWidth = 500
  const chartHeight = height - padding * 2
  
  const values = data.map(d => d.value)
  const maxValue = Math.max(...values, 100) * 1.15
  const minValue = 0

  const getX = (index: number) => padding + (index / (data.length - 1)) * (chartWidth - padding * 2)
  const getY = (val: number) => padding + chartHeight - ((val - minValue) / (maxValue - minValue)) * chartHeight

  // Create SVG path points
  const points = data.map((d, i) => `${getX(i)},${getY(d.value)}`).join(' ')
  
  // Area closed path points
  const areaPoints = data.length > 0 
    ? `${getX(0)},${getY(0)} ${points} ${getX(data.length - 1)},${getY(0)}` 
    : ''

  // Y-axis ticks
  const yTicks = 4
  const yTicksValues = Array.from({ length: yTicks + 1 }, (_, i) => minValue + (maxValue - minValue) * (i / yTicks))

  return (
    <svg viewBox={`0 0 ${chartWidth} ${height}`} className="chart-svg">
      <defs>
        <linearGradient id={`areaGrad-${color.replace(/[^a-zA-Z]/g, '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.45" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      
      {/* Grid Lines */}
      {yTicksValues.map((tick, i) => {
        const y = getY(tick)
        return (
          <g key={i}>
            <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} className="chart-grid-line" />
            <text x={padding - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
              {Math.round(tick)}
            </text>
          </g>
        )
      })}

      {/* X Axis Labels */}
      {data.map((d, i) => {
        const x = getX(i)
        // Show every other label if dataset is large
        if (data.length > 8 && i % 2 !== 0) return null
        return (
          <text key={i} x={x} y={height - padding + 18} textAnchor="middle" className="chart-axis-text">
            {d.label}
          </text>
        )
      })}

      {/* Area Path */}
      {isArea && areaPoints && (
        <polygon 
          points={areaPoints} 
          fill={`url(#areaGrad-${color.replace(/[^a-zA-Z]/g, '')})`} 
          className="chart-area-path" 
        />
      )}

      {/* Line Path */}
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
        style={{ strokeDasharray: '2000', strokeDashoffset: '0' }}
      />

      {/* Interactive Hover Nodes */}
      {data.map((d, i) => {
        const x = getX(i)
        const y = getY(d.value)
        return (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={hoveredIdx === i ? 6 : 4}
              className="chart-hover-marker"
              stroke={color}
              fill="var(--bg-card)"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          </g>
        )
      })}

      {/* Active Tooltip */}
      {hoveredIdx !== null && (
        <g>
          {/* Check boundary to align tooltip left or right */}
          <rect
            x={getX(hoveredIdx) + (hoveredIdx > data.length / 2 ? -100 : 10)}
            y={getY(data[hoveredIdx].value) - 25}
            width="90"
            height="32"
            className="chart-tooltip-box"
            stroke={color}
          />
          <text
            x={getX(hoveredIdx) + (hoveredIdx > data.length / 2 ? -55 : 55)}
            y={getY(data[hoveredIdx].value) - 5}
            textAnchor="middle"
            className="chart-tooltip-text"
          >
            {data[hoveredIdx].label}: {data[hoveredIdx].value.toLocaleString()}
          </text>
        </g>
      )}
    </svg>
  )
}

export const AreaChart: React.FC<Omit<LineChartProps, 'isArea'>> = (props) => {
  return <LineChart {...props} isArea={true} />
}


// ==========================================
// 2. BAR CHART
// ==========================================
interface BarChartProps {
  data: DataPoint[]
  height?: number
  color?: string
  horizontal?: boolean
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  height = 240,
  color = 'var(--leaf)',
  horizontal = false
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  
  if (!data || data.length === 0) return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Data Available</div>

  const padding = 45
  const chartWidth = 500
  const chartHeight = height - padding * 2
  
  const values = data.map(d => d.value)
  const maxValue = Math.max(...values, 10) * 1.1
  const minValue = 0

  if (horizontal) {
    const rowHeight = chartHeight / data.length
    const getX = (val: number) => padding + ((val - minValue) / (maxValue - minValue)) * (chartWidth - padding * 2)
    const getY = (index: number) => padding + index * rowHeight

    return (
      <svg viewBox={`0 0 ${chartWidth} ${height}`} className="chart-svg">
        {data.map((d, i) => {
          const y = getY(i) + rowHeight / 4
          const w = getX(d.value) - padding
          const barH = rowHeight / 2
          return (
            <g key={i}>
              <text x={padding - 8} y={y + barH / 2 + 4} textAnchor="end" className="chart-axis-text">
                {d.label}
              </text>
              <rect
                x={padding}
                y={y}
                width={Math.max(w, 2)}
                height={barH}
                fill={hoveredIdx === i ? 'var(--leaf-light)' : color}
                rx={barH / 4}
                style={{ transition: 'all 0.2s ease', cursor: 'pointer' }}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
              <text x={padding + w + 8} y={y + barH / 2 + 4} textAnchor="start" className="chart-axis-text" style={{ fontWeight: 600 }}>
                {d.value.toLocaleString()}
              </text>
            </g>
          )
        })}
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} className="chart-axis-line" />
      </svg>
    )
  }

  // Vertical Bar Chart
  const colWidth = (chartWidth - padding * 2) / data.length
  const getX = (index: number) => padding + index * colWidth
  const getY = (val: number) => padding + chartHeight - ((val - minValue) / (maxValue - minValue)) * chartHeight

  return (
    <svg viewBox={`0 0 ${chartWidth} ${height}`} className="chart-svg">
      {/* Grid Lines */}
      {Array.from({ length: 5 }, (_, i) => {
        const val = minValue + (maxValue - minValue) * (i / 4)
        const y = getY(val)
        return (
          <g key={i}>
            <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} className="chart-grid-line" />
            <text x={padding - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
              {Math.round(val).toLocaleString()}
            </text>
          </g>
        )
      })}

      {/* Bars */}
      {data.map((d, i) => {
        const x = getX(i) + colWidth / 6
        const y = getY(d.value)
        const barW = colWidth * (2/3)
        const barH = padding + chartHeight - y

        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={Math.max(barH, 2)}
              fill={hoveredIdx === i ? 'var(--leaf-light)' : color}
              rx={Math.min(barW / 4, 6)}
              style={{ transition: 'all 0.2s ease', cursor: 'pointer' }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
            <text x={x + barW / 2} y={height - padding + 16} textAnchor="middle" className="chart-axis-text">
              {d.label}
            </text>
          </g>
        )}
      )}

      {/* Tooltip */}
      {hoveredIdx !== null && (
        <g>
          <rect
            x={getX(hoveredIdx) + colWidth / 2 - 45}
            y={getY(data[hoveredIdx].value) - 35}
            width="90"
            height="26"
            className="chart-tooltip-box"
            stroke={color}
          />
          <text
            x={getX(hoveredIdx) + colWidth / 2}
            y={getY(data[hoveredIdx].value) - 18}
            textAnchor="middle"
            className="chart-tooltip-text"
          >
            {data[hoveredIdx].value.toLocaleString()}
          </text>
        </g>
      )}
    </svg>
  )
}


// ==========================================
// 3. STACKED BAR CHART
// ==========================================
interface StackedBarItem {
  label: string
  values: number[] // values corresponding to categories
}

interface StackedBarChartProps {
  data: StackedBarItem[]
  categories: string[]
  colors: string[]
  height?: number
}

export const StackedBarChart: React.FC<StackedBarChartProps> = ({
  data,
  categories,
  colors,
  height = 240
}) => {
  const [hoveredNode, setHoveredNode] = useState<{ barIdx: number; catIdx: number } | null>(null)
  
  if (!data || data.length === 0) return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Data Available</div>

  const padding = 45
  const chartWidth = 500
  const chartHeight = height - padding * 2

  // Max value is max of stack sums
  const maxStackSum = Math.max(...data.map(d => d.values.reduce((a, b) => a + b, 0)), 10)
  const maxValue = maxStackSum * 1.15
  const minValue = 0

  const colWidth = (chartWidth - padding * 2) / data.length
  const getX = (index: number) => padding + index * colWidth
  const getY = (val: number) => padding + chartHeight - ((val - minValue) / (maxValue - minValue)) * chartHeight

  return (
    <svg viewBox={`0 0 ${chartWidth} ${height}`} className="chart-svg">
      {/* Grid Lines */}
      {Array.from({ length: 5 }, (_, i) => {
        const val = minValue + (maxValue - minValue) * (i / 4)
        const y = getY(val)
        return (
          <g key={i}>
            <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} className="chart-grid-line" />
            <text x={padding - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
              {Math.round(val).toLocaleString()}
            </text>
          </g>
        )
      })}

      {/* Stacked Bars */}
      {data.map((d, barIdx) => {
        const x = getX(barIdx) + colWidth / 6
        const barW = colWidth * (2/3)
        let accumulatedVal = 0

        return (
          <g key={barIdx}>
            {d.values.map((val, catIdx) => {
              const bottomY = getY(accumulatedVal)
              accumulatedVal += val
              const topY = getY(accumulatedVal)
              const rectH = bottomY - topY
              
              const isHovered = hoveredNode?.barIdx === barIdx && hoveredNode?.catIdx === catIdx
              
              return (
                <rect
                  key={catIdx}
                  x={x}
                  y={topY}
                  width={barW}
                  height={Math.max(rectH, 1)}
                  fill={isHovered ? 'var(--leaf-light)' : colors[catIdx % colors.length]}
                  style={{ transition: 'fill 0.15s ease', cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredNode({ barIdx, catIdx })}
                  onMouseLeave={() => setHoveredNode(null)}
                />
              )
            })}
            
            <text x={x + barW / 2} y={height - padding + 16} textAnchor="middle" className="chart-axis-text">
              {d.label}
            </text>
          </g>
        )
      })}

      {/* Tooltip */}
      {hoveredNode !== null && (
        <g>
          <rect
            x={getX(hoveredNode.barIdx) + colWidth / 2 - 65}
            // Estimate Y pos from stacked height
            y={getY(data[hoveredNode.barIdx].values.slice(0, hoveredNode.catIdx + 1).reduce((a, b) => a + b, 0)) - 40}
            width="130"
            height="32"
            className="chart-tooltip-box"
            stroke={colors[hoveredNode.catIdx % colors.length]}
          />
          <text
            x={getX(hoveredNode.barIdx) + colWidth / 2}
            y={getY(data[hoveredNode.barIdx].values.slice(0, hoveredNode.catIdx + 1).reduce((a, b) => a + b, 0)) - 20}
            textAnchor="middle"
            className="chart-tooltip-text"
          >
            {categories[hoveredNode.catIdx]}: {data[hoveredNode.barIdx].values[hoveredNode.catIdx].toLocaleString()}
          </text>
        </g>
      )}
    </svg>
  )
}


// ==========================================
// 4. PIE CHART & DONUT CHART
// ==========================================
interface PieSlice {
  label: string
  value: number
  color: string
}

interface PieChartProps {
  data: PieSlice[]
  height?: number
  isDonut?: boolean
}

export const PieChart: React.FC<PieChartProps> = ({
  data,
  height = 240,
  isDonut = false
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  
  if (!data || data.length === 0) return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Data Available</div>

  const chartWidth = 400
  const cx = 130
  const cy = height / 2
  const outerR = Math.min(cx, cy) - 20
  const innerR = isDonut ? outerR * 0.55 : 0

  const total = data.reduce((sum, item) => sum + item.value, 0)
  
  // Keep track of accumulated angle
  let accumulatedAngle = -Math.PI / 2 // Start at 12 o'clock

  const slices = data.map((slice, i) => {
    const percent = slice.value / (total || 1)
    const angleRange = percent * 2 * Math.PI
    
    const startAngle = accumulatedAngle
    const endAngle = accumulatedAngle + angleRange
    accumulatedAngle = endAngle

    // Calculate arc segment
    const startOuterX = cx + outerR * Math.cos(startAngle)
    const startOuterY = cy + outerR * Math.sin(startAngle)
    const endOuterX = cx + outerR * Math.cos(endAngle)
    const endOuterY = cy + outerR * Math.sin(endAngle)
    const startInnerX = cx + innerR * Math.cos(startAngle)
    const startInnerY = cy + innerR * Math.sin(startAngle)
    const endInnerX = cx + innerR * Math.cos(endAngle)
    const endInnerY = cy + innerR * Math.sin(endAngle)

    const largeArcFlag = angleRange <= Math.PI ? '0' : '1'

    const pathData = `
      M ${startOuterX} ${startOuterY}
      A ${outerR} ${outerR} 0 ${largeArcFlag} 1 ${endOuterX} ${endOuterY}
      L ${endInnerX} ${endInnerY}
      A ${innerR} ${innerR} 0 ${largeArcFlag} 0 ${startInnerX} ${startInnerY}
      Z
    `

    // Center point of the segment for text label positions
    const midAngle = startAngle + angleRange / 2
    const labelR = innerR + (outerR - innerR) * 0.65
    const lx = cx + labelR * Math.cos(midAngle)
    const ly = cy + labelR * Math.sin(midAngle)

    return {
      pathData,
      color: slice.color,
      label: slice.label,
      value: slice.value,
      percent,
      lx, ly
    }
  })

  return (
    <svg viewBox={`0 0 ${chartWidth} ${height}`} className="chart-svg">
      {/* Slices */}
      {slices.map((slice, i) => {
        const isHovered = hoveredIdx === i
        const scale = isHovered ? 1.05 : 1
        return (
          <g key={i}>
            <path
              d={slice.pathData}
              fill={slice.color}
              opacity={hoveredIdx === null || isHovered ? 1 : 0.7}
              transform-origin={`${cx} ${cy}`}
              style={{
                transform: `scale(${scale})`,
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: 'pointer'
              }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
            {/* Draw percentage if large enough */}
            {slice.percent > 0.08 && (
              <text
                x={slice.lx}
                y={slice.ly + 4}
                fill="#FFFFFF"
                fontSize="10"
                fontWeight="700"
                textAnchor="middle"
                style={{ pointerEvents: 'none' }}
              >
                {Math.round(slice.percent * 100)}%
              </text>
            )}
          </g>
        )
      })}

      {/* Donut Center Label */}
      {isDonut && (
        <g style={{ pointerEvents: 'none' }}>
          <circle cx={cx} cy={cy} r={innerR - 2} fill="var(--bg-card)" />
          {hoveredIdx !== null ? (
            <>
              <text x={cx} y={cy - 6} textAnchor="middle" className="chart-axis-text" fontSize="9">
                {slices[hoveredIdx].label}
              </text>
              <text x={cx} y={cy + 12} textAnchor="middle" className="chart-tooltip-text" fontSize="13" fontWeight="800">
                {slices[hoveredIdx].value.toLocaleString()}
              </text>
            </>
          ) : (
            <>
              <text x={cx} y={cy - 6} textAnchor="middle" className="chart-axis-text" fontSize="9">
                TOTAL
              </text>
              <text x={cx} y={cy + 12} textAnchor="middle" className="chart-tooltip-text" fontSize="13" fontWeight="800">
                {total.toLocaleString()}
              </text>
            </>
          )}
        </g>
      )}

      {/* Right Legend */}
      <g transform={`translate(${cx + outerR + 25}, ${cy - (data.length * 18) / 2})`}>
        {data.map((d, i) => (
          <g key={i} transform={`translate(0, ${i * 18})`} style={{ cursor: 'pointer' }} onMouseEnter={() => setHoveredIdx(i)} onMouseLeave={() => setHoveredIdx(null)}>
            <circle cx="5" cy="5" r="5" fill={d.color} />
            <text x="18" y="9" className="chart-axis-text" fontSize="11" fontWeight={hoveredIdx === i ? 'bold' : 'normal'}>
              {d.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  )
}

export const DonutChart: React.FC<Omit<PieChartProps, 'isDonut'>> = (props) => {
  return <PieChart {...props} isDonut={true} />
}


// ==========================================
// 5. GAUGE CHART (ENERGY EFFICIENCY SPEEDOMETER)
// ==========================================
interface GaugeChartProps {
  value: number // 0 to 100
  height?: number
  title?: string
}

export const GaugeChart: React.FC<GaugeChartProps> = ({
  value,
  height = 180,
  title = 'Efficiency'
}) => {
  const cx = 150
  const cy = height - 20
  const r = 90
  const strokeW = 18

  // Speedometer ranges from -180 deg (left) to 0 deg (right)
  // Clamp value between 0 and 100
  const clampedVal = Math.min(Math.max(value, 0), 100)
  const angleDeg = -180 + (clampedVal / 100) * 180
  const angleRad = (angleDeg * Math.PI) / 180

  // Needle coordinates
  const needleLen = r - 10
  const needleX = cx + needleLen * Math.cos(angleRad)
  const needleY = cy + needleLen * Math.sin(angleRad)

  // Arcs for color bands (Red: 0-50, Yellow: 50-80, Green: 80-100)
  const getBandPath = (startPct: number, endPct: number) => {
    const startA = -Math.PI + (startPct / 100) * Math.PI
    const endA = -Math.PI + (endPct / 100) * Math.PI
    const x1 = cx + r * Math.cos(startA)
    const y1 = cy + r * Math.sin(startA)
    const x2 = cx + r * Math.cos(endA)
    const y2 = cy + r * Math.sin(endA)
    return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`
  }

  return (
    <svg viewBox={`0 0 300 ${height}`} className="chart-svg" style={{ maxWidth: '300px', margin: '0 auto' }}>
      {/* Background arc bands */}
      <path d={getBandPath(0, 50)} fill="none" stroke="var(--danger)" strokeWidth={strokeW} opacity="0.8" />
      <path d={getBandPath(50, 80)} fill="none" stroke="var(--amber)" strokeWidth={strokeW} opacity="0.8" />
      <path d={getBandPath(80, 100)} fill="none" stroke="var(--success)" strokeWidth={strokeW} opacity="0.8" />

      {/* Pointer Needle */}
      <line
        x1={cx}
        y1={cy}
        x2={needleX}
        y2={needleY}
        stroke="var(--text-main)"
        strokeWidth="3.5"
        strokeLinecap="round"
        className="gauge-needle"
      />
      <circle cx={cx} cy={cy} r="7" fill="var(--text-main)" />
      <circle cx={cx} cy={cy} r="3" fill="var(--white)" />

      {/* Gauge Value Label */}
      <text x={cx} y={cy - 20} textAnchor="middle" className="chart-tooltip-text" fontSize="24" fontWeight="800">
        {Math.round(value)}%
      </text>
      <text x={cx} y={cy + 15} textAnchor="middle" className="chart-axis-text" fontSize="11" fontWeight="700">
        {title.toUpperCase()}
      </text>
    </svg>
  )
}


// ==========================================
// 6. HEAT MAP
// ==========================================
interface HeatMapProps {
  // 2D Matrix of rows (Departments) and columns (Months)
  rows: string[]
  cols: string[]
  data: number[][] // data[rowIdx][colIdx]
  height?: number
}

export const HeatMap: React.FC<HeatMapProps> = ({
  rows,
  cols,
  data,
  height = 240
}) => {
  const [hoveredCell, setHoveredCell] = useState<{ r: number; c: number } | null>(null)
  
  if (!data || data.length === 0) return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Data Available</div>

  const paddingLeft = 100
  const paddingTop = 30
  const paddingRight = 30
  const paddingBottom = 40
  
  const chartWidth = 550
  const chartHeight = height - paddingTop - paddingBottom
  
  const cellW = (chartWidth - paddingLeft - paddingRight) / cols.length
  const cellH = chartHeight / rows.length

  // Find max value in grid for density coloring
  const flatVals = data.flat()
  const maxVal = Math.max(...flatVals, 1)

  return (
    <svg viewBox={`0 0 ${chartWidth} ${height}`} className="chart-svg">
      {/* Row Labels (Departments) */}
      {rows.map((row, rIdx) => (
        <text
          key={rIdx}
          x={paddingLeft - 12}
          y={paddingTop + rIdx * cellH + cellH / 2 + 4}
          textAnchor="end"
          className="chart-axis-text"
          fontWeight="600"
        >
          {row}
        </text>
      ))}

      {/* Cells Grid */}
      {rows.map((_, rIdx) => 
        cols.map((_, cIdx) => {
          const val = data[rIdx]?.[cIdx] || 0
          const x = paddingLeft + cIdx * cellW
          const y = paddingTop + rIdx * cellH
          const density = val / maxVal
          
          return (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={x}
              y={y}
              width={cellW}
              height={cellH}
              className="heatmap-cell"
              fill="var(--leaf)"
              opacity={0.06 + density * 0.94}
              onMouseEnter={() => setHoveredCell({ r: rIdx, c: cIdx })}
              onMouseLeave={() => setHoveredCell(null)}
            />
          )
        })
      )}

      {/* Column Labels (Months) */}
      {cols.map((col, cIdx) => (
        <text
          key={cIdx}
          x={paddingLeft + cIdx * cellW + cellW / 2}
          y={height - paddingBottom + 16}
          textAnchor="middle"
          className="chart-axis-text"
        >
          {col}
        </text>
      ))}

      {/* Tooltip Overlay */}
      {hoveredCell !== null && (
        <g>
          <rect
            x={paddingLeft + hoveredCell.c * cellW + cellW / 2 - 75}
            y={paddingTop + hoveredCell.r * cellH - 32}
            width="150"
            height="26"
            className="chart-tooltip-box"
            stroke="var(--leaf)"
          />
          <text
            x={paddingLeft + hoveredCell.c * cellW + cellW / 2}
            y={paddingTop + hoveredCell.r * cellH - 15}
            textAnchor="middle"
            className="chart-tooltip-text"
          >
            {rows[hoveredCell.r]}: {data[hoveredCell.r][hoveredCell.c].toLocaleString()} units
          </text>
        </g>
      )}
    </svg>
  )
}


// ==========================================
// 7. RADAR CHART
// ==========================================
interface RadarChartProps {
  labels: string[]
  data: number[] // 0 to 100 values
  height?: number
  color?: string
}

export const RadarChart: React.FC<RadarChartProps> = ({
  labels,
  data,
  height = 240,
  color = 'var(--leaf)'
}) => {
  if (!data || data.length === 0) return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Data Available</div>

  const chartWidth = 320
  const cx = chartWidth / 2
  const cy = height / 2
  const maxR = Math.min(cx, cy) - 35

  const numPoints = labels.length
  const getCoordinates = (index: number, valuePct: number) => {
    const angle = (2 * Math.PI * index) / numPoints - Math.PI / 2
    const currentR = (valuePct / 100) * maxR
    const x = cx + currentR * Math.cos(angle)
    const y = cy + currentR * Math.sin(angle)
    return { x, y }
  }

  // Draw concentric polygon web rings
  const webLevels = [25, 50, 75, 100]
  const renderWebRing = (level: number) => {
    const points = Array.from({ length: numPoints }, (_, i) => {
      const { x, y } = getCoordinates(i, level)
      return `${x},${y}`
    }).join(' ')
    return <polygon key={level} points={points} className="radar-web-ring" />
  }

  // Polygon points representing data
  const dataPoints = data.map((d, i) => {
    const { x, y } = getCoordinates(i, d)
    return `${x},${y}`
  }).join(' ')

  return (
    <svg viewBox={`0 0 ${chartWidth} ${height}`} className="chart-svg" style={{ maxWidth: '320px', margin: '0 auto' }}>
      {/* Background Web Rings */}
      {webLevels.map(renderWebRing)}

      {/* Axis lines and labels */}
      {labels.map((lbl, i) => {
        const endPt = getCoordinates(i, 100)
        const labelPt = getCoordinates(i, 118) // position label outside web
        return (
          <g key={i}>
            <line x1={cx} y1={cy} x2={endPt.x} y2={endPt.y} stroke="var(--border-card)" strokeWidth="0.8" />
            <text
              x={labelPt.x}
              y={labelPt.y + 4}
              textAnchor={labelPt.x > cx ? 'start' : labelPt.x < cx ? 'end' : 'middle'}
              className="chart-axis-text"
              fontSize="9"
              fontWeight="600"
            >
              {lbl}
            </text>
          </g>
        )
      })}

      {/* Filled Area Polygon */}
      <polygon
        points={dataPoints}
        fill={color}
        fillOpacity="0.25"
        stroke={color}
        strokeWidth="2.5"
        style={{ transition: 'all 0.5s ease-in-out' }}
      />

      {/* Dots on Vertices */}
      {data.map((d, i) => {
        const { x, y } = getCoordinates(i, d)
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="3.5"
            fill={color}
            stroke="var(--bg-card)"
            strokeWidth="1.5"
          />
        )
      })}
    </svg>
  )
}
