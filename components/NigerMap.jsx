'use client'

import { useState } from 'react'
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps'
import { geoCentroid } from 'd3-geo'

// Distinct purple-family shades per region (resembles the reference colored map)
const SHADES = ['#7A5CC9', '#9170D6', '#6B47BD', '#A98AE0', '#5C3AA8', '#8360CF', '#7551C4', '#B79CE8']

export default function NigerMap({ regions = [], activeName, onSelect }) {
  const [hovered, setHovered] = useState(null)
  const byName = {}
  ;(Array.isArray(regions) ? regions : []).forEach((r) => { byName[r.name] = r })

  return (
    <div className="w-full">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ center: [8.6, 17.5], scale: 1750 }}
        width={520}
        height={460}
        style={{ width: '100%', height: 'auto' }}
      >
        <Geographies geography="/niger-regions.geojson">
          {({ geographies }) =>
            geographies.map((geo, i) => {
              const name = geo.properties.name
              const isActive = activeName === name
              const isHover = hovered === name
              const base = SHADES[i % SHADES.length]
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  onClick={() => onSelect && onSelect(name)}
                  onMouseEnter={() => setHovered(name)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    default: {
                      fill: isActive ? '#2B145F' : base,
                      stroke: '#FFFFFF',
                      strokeWidth: 1,
                      outline: 'none',
                      cursor: 'pointer',
                      transition: 'fill 0.25s',
                    },
                    hover: { fill: '#2B145F', stroke: '#FFFFFF', strokeWidth: 1.2, outline: 'none', cursor: 'pointer' },
                    pressed: { fill: '#2B145F', outline: 'none' },
                  }}
                />
              )
            })
          }
        </Geographies>

        <Geographies geography="/niger-regions.geojson">
          {({ geographies }) =>
            geographies.map((geo) => {
              const centroid = geoCentroid(geo)
              const name = geo.properties.name
              return (
                <Marker key={`m-${geo.rsmKey}`} coordinates={centroid}>
                  <text
                    textAnchor="middle"
                    style={{ fontFamily: 'Poppins, sans-serif', fontSize: 9, fontWeight: 700, fill: '#FFFFFF', pointerEvents: 'none', textShadow: '0 1px 2px rgba(0,0,0,0.4)' }}
                  >
                    {name}
                  </text>
                </Marker>
              )
            })
          }
        </Geographies>
      </ComposableMap>
    </div>
  )
}
