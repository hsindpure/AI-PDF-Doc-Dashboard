// frontend/src/components/ChartContainer.js
import React from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  ScatterChart,  // ADD THIS
  Scatter, 
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Empty } from 'antd';

const ChartContainer = ({ chart, isDarkMode, height = 300 }) => {
  if (!chart || !chart.data || chart.data.length === 0) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Empty 
          description="No data available"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}
        />
      </div>
    );
  }

  const { type, data, config } = chart;
  
  // Color palette for charts
  const colors = ['#1890ff', '#52c41a', '#fa8c16', '#f5222d', '#722ed1', '#eb2f96'];
  
  // Theme-aware colors
  const axisColor = isDarkMode ? '#a0a0a0' : '#666';
  const gridColor = isDarkMode ? '#434343' : '#f0f0f0';
  const tooltipBg = isDarkMode ? '#262626' : '#fff';
  const tooltipBorder = isDarkMode ? '#434343' : '#d9d9d9';

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: tooltipBg,
          border: `1px solid ${tooltipBorder}`,
          borderRadius: '6px',
          padding: '12px',
          boxShadow: '0 3px 6px -4px rgba(0, 0, 0, 0.12)'
        }}>
          <p style={{ 
            color: isDarkMode ? '#fff' : '#000', 
            margin: '0 0 8px 0',
            fontWeight: 'bold'
          }}>
            {label}
          </p>
          {payload.map((entry, index) => (
            <p key={index} style={{ 
              color: entry.color, 
              margin: '4px 0',
              fontSize: '14px'
            }}>
              {`${entry.name}: ${typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const commonProps = {
    data,
    margin: config?.margin || { top: 20, right: 30, left: 20, bottom: 5 }
  };

  const renderChart = () => {
    switch (type.toLowerCase()) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis 
              dataKey={config?.xAxisKey} 
              tick={{ fill: axisColor, fontSize: 12 }}
            />
            <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {chart.measures?.map((measure, index) => (
              <Bar 
                key={measure}
                dataKey={measure} 
                fill={colors[index % colors.length]}
                name={measure.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis 
              dataKey={config?.xAxisKey} 
              tick={{ fill: axisColor, fontSize: 12 }}
            />
            <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {chart.measures?.map((measure, index) => (
              <Line 
                key={measure}
                type="monotone"
                dataKey={measure} 
                stroke={colors[index % colors.length]}
                strokeWidth={3}
                dot={{ fill: colors[index % colors.length], strokeWidth: 2, r: 4 }}
                name={measure.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              />
            ))}
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis 
              dataKey={config?.xAxisKey} 
              tick={{ fill: axisColor, fontSize: 12 }}
            />
            <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {chart.measures?.map((measure, index) => (
              <Area 
                key={measure}
                type="monotone"
                dataKey={measure} 
                stackId="1"
                stroke={colors[index % colors.length]}
                fill={colors[index % colors.length]}
                fillOpacity={0.6}
                name={measure.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              />
            ))}
          </AreaChart>
        );

        case 'stacked bar':
          return (
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis 
                dataKey={config?.xAxisKey} 
                tick={{ fill: axisColor, fontSize: 12 }}
              />
              <YAxis tick={{ fill: axisColor, fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {chart.measures?.map((measure, index) => (
                <Bar 
                  key={measure}
                  dataKey={measure} 
                  fill={colors[index % colors.length]}
                  stackId="stack"  // This makes it stacked
                  name={measure.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  radius={index === chart.measures.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                />
              ))}
            </BarChart>
          );

          case 'horizontal bar':
      return (
        <BarChart {...commonProps} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis type="number" tick={{ fill: axisColor, fontSize: 12 }} />
          <YAxis 
            type="category"
            dataKey={config?.xAxisKey} 
            tick={{ fill: axisColor, fontSize: 12 }}
            width={100}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {chart.measures?.map((measure, index) => (
            <Bar 
              key={measure}
              dataKey={measure} 
              fill={colors[index % colors.length]}
              name={measure.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              radius={[0, 4, 4, 0]}
            />
          ))}
        </BarChart>
      );

      case 'table':
        return (
          <div style={{ 
            maxHeight: height, 
            overflowY: 'auto',
            overflowX: 'auto'
          }}>
            <table style={{ 
              width: '100%', 
              borderCollapse: 'collapse',
              fontSize: '12px'
            }}>
              <thead style={{ 
                position: 'sticky', 
                top: 0, 
                background: isDarkMode ? '#262626' : '#fafafa',
                borderBottom: `2px solid ${gridColor}`
              }}>
                <tr>
                  {Object.keys(data[0] || {}).map((key, index) => (
                    <th key={index} style={{ 
                      padding: '12px 8px',
                      textAlign: 'left',
                      color: axisColor,
                      fontWeight: 'bold',
                      borderBottom: `1px solid ${gridColor}`
                    }}>
                      {key.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.slice(0, 20).map((row, rowIndex) => (
                  <tr key={rowIndex} style={{ 
                    borderBottom: `1px solid ${gridColor}`,
                    '&:hover': { background: isDarkMode ? '#2a2a2a' : '#f5f5f5' }
                  }}>
                    {Object.values(row).map((value, colIndex) => (
                      <td key={colIndex} style={{ 
                        padding: '8px',
                        color: isDarkMode ? '#fff' : '#000'
                      }}>
                        {typeof value === 'number' ? value.toLocaleString() : value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {data.length > 20 && (
              <div style={{ 
                padding: '8px', 
                textAlign: 'center', 
                color: axisColor,
                fontSize: '11px'
              }}>
                Showing 20 of {data.length} rows
              </div>
            )}
          </div>
        );


case 'scatter':
  return (
    <ScatterChart {...commonProps}>
      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
      <XAxis 
        type="number"
        dataKey={config?.xAxisKey || chart.measures?.[0]} 
        name={config?.xAxisKey || chart.measures?.[0]}
        tick={{ fill: axisColor, fontSize: 12 }}
      />
      <YAxis 
        type="number"
        dataKey={chart.measures?.[1] || chart.measures?.[0]}
        name={chart.measures?.[1] || chart.measures?.[0]}
        tick={{ fill: axisColor, fontSize: 12 }}
      />
      <Tooltip 
        content={<CustomTooltip />}
        cursor={{ strokeDasharray: '3 3' }}
      />
      <Legend />
      <Scatter 
        name={chart.title}
        data={data}
        fill={colors[0]}
        shape="circle"
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
        ))}
      </Scatter>
    </ScatterChart>
  );

      case 'pie':
        return (
          <PieChart {...commonProps}>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={Math.min(height * 0.35, 120)}
              fill="#8884d8"
              dataKey={config?.dataKey}
              nameKey={config?.nameKey}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        );

      default:
        return (
          <div style={{ 
            height, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: isDarkMode ? '#a0a0a0' : '#666'
          }}>
            <Empty 
              description={`Chart type "${type}" not supported`}
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </div>
        );
    }
  };

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
};

export default ChartContainer;