// frontend/src/components/DataTable.js
import React, { useMemo } from 'react';
import DataTable from 'react-data-table-component';
import { Card, Button, Space, Tag, Typography } from 'antd';
import { DownloadOutlined, EyeOutlined } from '@ant-design/icons';

const { Paragraph } = Typography;

const DataTableComponent = ({ data, title, isDarkMode, isLowQuality = false }) => {
  
  const columns = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    // For low quality data, use specific columns
    if (isLowQuality) {
      return [
        {
          name: 'ID',
          selector: row => row.id,
          sortable: true,
          width: '80px'
        },
        {
          name: 'Type',
          selector: row => row.type,
          sortable: true,
          cell: row => (
            <Tag color={row.type === 'Unstructured Text' ? 'orange' : 'red'}>
              {row.type}
            </Tag>
          ),
          width: '150px'
        },
        {
          name: 'Content Preview',
          selector: row => row.content,
          wrap: true,
          cell: row => (
            <Paragraph 
              ellipsis={{ rows: 3, expandable: true, symbol: 'more' }}
              style={{ 
                margin: 0, 
                fontSize: '11px',
                color: isDarkMode ? '#a0a0a0' : '#666'
              }}
            >
              {row.content}
            </Paragraph>
          )
        },
        {
          name: 'Length',
          selector: row => row.length,
          sortable: true,
          cell: row => `${row.length} chars`,
          width: '100px'
        },
        {
          name: 'Reason',
          selector: row => row.reason,
          wrap: true,
          cell: row => (
            <span style={{ fontSize: '11px', color: '#999' }}>
              {row.reason}
            </span>
          )
        }
      ];
    }
    
    // For regular structured data
    const firstRow = data[0];
    const columnKeys = Object.keys(firstRow).filter(key => !key.startsWith('_'));
    
    return columnKeys.map(key => ({
      name: key.replace(/[_-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      selector: row => row[key],
      sortable: true,
      wrap: true,
      cell: row => {
        const value = row[key];
        if (typeof value === 'number') {
          return value.toLocaleString();
        }
        return value;
      }
    }));
  }, [data, isLowQuality, isDarkMode]);

  const exportToCSV = () => {
    if (!data || data.length === 0) return;
    
    if (isLowQuality) {
      // Export low quality data with full content
      const headers = 'ID,Type,Content,Length,Reason';
      const rows = data.map(row => {
        const content = (row.fullContent || row.content || '').replace(/"/g, '""').replace(/\n/g, ' ');
        return `${row.id},"${row.type}","${content}",${row.length},"${row.reason}"`;
      }).join('\n');
      
      const csv = `${headers}\n${rows}`;
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `low_quality_data_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    
    // Regular export for structured data
    const headers = Object.keys(data[0]).filter(key => !key.startsWith('_')).join(',');
    const rows = data.map(row => 
      Object.keys(row)
        .filter(key => !key.startsWith('_'))
        .map(key => {
          const value = row[key];
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        })
        .join(',')
    ).join('\n');
    
    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const customStyles = {
    header: {
      style: {
        backgroundColor: isDarkMode ? '#1f1f1f' : '#fafafa',
        color: isDarkMode ? '#fff' : '#000',
        fontSize: '16px',
        fontWeight: 'bold',
        padding: '16px'
      }
    },
    headRow: {
      style: {
        backgroundColor: isDarkMode ? '#262626' : '#f0f0f0',
        color: isDarkMode ? '#fff' : '#000',
        fontSize: '13px',
        fontWeight: 'bold',
        borderBottom: `2px solid ${isDarkMode ? '#434343' : '#d9d9d9'}`
      }
    },
    rows: {
      style: {
        backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
        color: isDarkMode ? '#fff' : '#000',
        fontSize: '12px',
        minHeight: isLowQuality ? '80px' : '48px',
        '&:hover': {
          backgroundColor: isDarkMode ? '#2a2a2a' : '#f5f5f5'
        },
        borderBottom: `1px solid ${isDarkMode ? '#434343' : '#f0f0f0'}`
      }
    },
    pagination: {
      style: {
        backgroundColor: isDarkMode ? '#1f1f1f' : '#fff',
        color: isDarkMode ? '#fff' : '#000',
        borderTop: `1px solid ${isDarkMode ? '#434343' : '#f0f0f0'}`
      }
    }
  };

  return (
    <Card 
      title={
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <span style={{ color: isDarkMode ? '#fff' : '#000' }}>{title}</span>
          <Button 
            icon={<DownloadOutlined />}
            onClick={exportToCSV}
            size="small"
          >
            Export CSV
          </Button>
        </Space>
      }
      style={{ 
        background: isDarkMode ? '#1f1f1f' : '#fff',
        borderColor: isDarkMode ? '#434343' : '#f0f0f0'
      }}
    >
      <DataTable
        columns={columns}
        data={data}
        pagination
        paginationPerPage={10}
        paginationRowsPerPageOptions={[10, 20, 50]}
        highlightOnHover
        responsive
        customStyles={customStyles}
        noDataComponent={
          <div style={{ padding: '24px', color: isDarkMode ? '#a0a0a0' : '#666' }}>
            No data available
          </div>
        }
      />
    </Card>
  );
};

export default DataTableComponent;