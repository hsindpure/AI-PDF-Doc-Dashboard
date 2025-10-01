// frontend/src/components/AdminPage.js
import React, { useState, useEffect } from 'react';
import { 
  Layout, 
  Typography, 
  Button, 
  Card, 
  Space, 
  Statistic, 
  Switch,
  Spin,
  Alert,
  message,
  Tag,
  Row,
  Col,
  Popconfirm
} from 'antd';
import { 
  ArrowLeftOutlined, 
  SunOutlined,
  MoonOutlined,
  DatabaseOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  FileTextOutlined,
  DeleteOutlined,
  ReloadOutlined,
  GlobalOutlined  
} from '@ant-design/icons';
import DataTable from 'react-data-table-component';
import { apiService } from '../services/api';

const { Header, Content } = Layout;
const { Title } = Typography;

const AdminPage = ({ onBack, onToggleTheme, isDarkMode }) => {
  const [loading, setLoading] = useState(true);
  const [auditLogs, setAuditLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAuditData();
  }, []);

  const loadAuditData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [logsResponse, statsResponse] = await Promise.all([
        apiService.getAuditLogs(),
        apiService.getAuditStats()
      ]);

      if (logsResponse.success) {
        setAuditLogs(logsResponse.logs);
      }

      if (statsResponse.success) {
        setStats(statsResponse.stats);
      }

      message.success('Audit data loaded successfully');
    } catch (error) {
      console.error('Error loading audit data:', error);
      setError(error.message);
      message.error('Failed to load audit data');
    } finally {
      setLoading(false);
    }
  };

  const handleClearLogs = async () => {
    try {
      const response = await apiService.clearAuditLogs();
      if (response.success) {
        message.success(response.message);
        loadAuditData();
      }
    } catch (error) {
      message.error('Failed to clear audit logs');
    }
  };

  const columns = [
    {
        name: 'ID',
        selector: row => row.id,
        sortable: true,
        width: '70px'
      },
      {
        name: 'Session ID',
        selector: row => row.sessionId,
        cell: row => (
          <span style={{ 
            fontSize: '11px', 
            fontFamily: 'monospace',
            color: isDarkMode ? '#a0a0a0' : '#666'
          }}>
            {row.sessionId.substring(0, 20)}...
          </span>
        ),
        width: '180px'
      },
      // ADD THIS NEW COLUMN
      {
        name: 'IP Address',
        selector: row => row.ipAddress,
        sortable: true,
        cell: row => (
          <span style={{ 
            fontSize: '11px', 
            fontFamily: 'monospace',
            color: isDarkMode ? '#1890ff' : '#1890ff'
          }}>
            {row.ipAddress || 'Unknown'}
          </span>
        ),
        width: '130px'
      },
    {
      name: 'File Name',
      selector: row => row.fileName,
      sortable: true,
      wrap: true,
      cell: row => (
        <span style={{ fontSize: '12px' }}>
          <FileTextOutlined style={{ marginRight: '6px', color: '#1890ff' }} />
          {row.fileName}
        </span>
      )
    },
    {
      name: 'Type',
      selector: row => row.fileType,
      sortable: true,
      cell: row => (
        <Tag color={row.fileType === '.pdf' ? 'blue' : 'green'}>
          {row.fileType}
        </Tag>
      ),
      width: '80px'
    },
    {
      name: 'Size',
      selector: row => row.fileSize,
      sortable: true,
      cell: row => `${(row.fileSize / 1024).toFixed(2)} KB`,
      width: '100px'
    },
    {
      name: 'Status',
      selector: row => row.status,
      sortable: true,
      cell: row => (
        <Tag 
          icon={row.hasData ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
          color={row.hasData ? 'success' : 'warning'}
        >
          {row.status}
        </Tag>
      ),
      width: '150px'
    },
    {
      name: 'Records',
      selector: row => row.recordCount,
      sortable: true,
      cell: row => (
        <Space direction="vertical" size="small" style={{ fontSize: '11px' }}>
          <span style={{ color: '#52c41a' }}>✓ {row.recordCount}</span>
          {row.lowQualityRecords > 0 && (
            <span style={{ color: '#fa8c16' }}>⚠ {row.lowQualityRecords}</span>
          )}
        </Space>
      ),
      width: '90px'
    },
    {
      name: 'Date & Time',
      selector: row => row.timestamp,
      sortable: true,
      cell: row => (
        <span style={{ fontSize: '11px', color: isDarkMode ? '#a0a0a0' : '#666' }}>
          {new Date(row.timestamp).toLocaleString()}
        </span>
      ),
      width: '160px'
    }
  ];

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
        minHeight: '60px',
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

  if (loading) {
    return (
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: isDarkMode ? '#141414' : '#f0f2f5'
      }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: isDarkMode ? '#141414' : '#f0f2f5' }}>
      {/* Header */}
      <Header style={{ 
        background: isDarkMode ? '#001529' : '#fff',
        borderBottom: `1px solid ${isDarkMode ? '#434343' : '#f0f0f0'}`,
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <Button 
            type="text" 
            icon={<ArrowLeftOutlined />} 
            onClick={onBack}
            style={{ color: isDarkMode ? '#fff' : '#000' }}
          >
            Back
          </Button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <DatabaseOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
            <Title level={4} style={{ margin: 0, color: isDarkMode ? '#fff' : '#000' }}>
              Admin - Audit Logs
            </Title>
          </div>
        </div>

        <Space>
          <Button 
            icon={<ReloadOutlined />}
            onClick={loadAuditData}
          >
            Refresh
          </Button>
          
          <Popconfirm
            title="Clear all audit logs?"
            description="This action cannot be undone."
            onConfirm={handleClearLogs}
            okText="Yes"
            cancelText="No"
          >
            <Button 
              icon={<DeleteOutlined />}
              danger
            >
              Clear Logs
            </Button>
          </Popconfirm>

          <div style={{ 
            borderLeft: `1px solid ${isDarkMode ? '#434343' : '#f0f0f0'}`, 
            paddingLeft: '16px',
            marginLeft: '8px'
          }}>
            <Space>
              <SunOutlined style={{ color: isDarkMode ? '#fff' : '#000' }} />
              <Switch checked={isDarkMode} onChange={onToggleTheme} />
              <MoonOutlined style={{ color: isDarkMode ? '#fff' : '#000' }} />
            </Space>
          </div>
        </Space>
      </Header>

      {/* Content */}
      <Content style={{ padding: '24px' }}>
        {error && (
          <Alert
            message="Error"
            description={error}
            type="error"
            showIcon
            closable
            style={{ marginBottom: '24px' }}
          />
        )}

        {/* Statistics Cards */}
        {stats && (
  <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
    <Col xs={24} sm={12} lg={6}>
      <Card style={{ 
        background: isDarkMode ? '#1f1f1f' : '#fff',
        borderColor: isDarkMode ? '#434343' : '#f0f0f0'
      }}>
        <Statistic
          title={<span style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}>Total Uploads</span>}
          value={stats.totalUploads}
          valueStyle={{ color: isDarkMode ? '#fff' : '#000' }}
          prefix={<FileTextOutlined />}
        />
      </Card>
    </Col>
    
    <Col xs={24} sm={12} lg={6}>
      <Card style={{ 
        background: isDarkMode ? '#1f1f1f' : '#fff',
        borderColor: isDarkMode ? '#434343' : '#f0f0f0'
      }}>
        <Statistic
          title={<span style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}>Successful</span>}
          value={stats.successfulUploads}
          valueStyle={{ color: '#52c41a' }}
          prefix={<CheckCircleOutlined />}
        />
      </Card>
    </Col>
    
    <Col xs={24} sm={12} lg={6}>
      <Card style={{ 
        background: isDarkMode ? '#1f1f1f' : '#fff',
        borderColor: isDarkMode ? '#434343' : '#f0f0f0'
      }}>
        <Statistic
          title={<span style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}>Success Rate</span>}
          value={stats.successRate}
          valueStyle={{ color: isDarkMode ? '#fff' : '#000' }}
          suffix="%"
        />
      </Card>
    </Col>
    
    <Col xs={24} sm={12} lg={6}>
      <Card style={{ 
        background: isDarkMode ? '#1f1f1f' : '#fff',
        borderColor: isDarkMode ? '#434343' : '#f0f0f0'
      }}>
        <Statistic
          title={<span style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}>Total Records</span>}
          value={stats.totalRecords}
          valueStyle={{ color: isDarkMode ? '#fff' : '#000' }}
          prefix={<DatabaseOutlined />}
        />
      </Card>
    </Col>
    
    {/* ADD THIS NEW CARD HERE - BEFORE THE CLOSING </Row> */}
    <Col xs={24} sm={12} lg={6}>
      <Card style={{ 
        background: isDarkMode ? '#1f1f1f' : '#fff',
        borderColor: isDarkMode ? '#434343' : '#f0f0f0'
      }}>
        <Statistic
          title={<span style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}>Unique IPs</span>}
          value={stats.uniqueIPs || 0}
          valueStyle={{ color: isDarkMode ? '#fff' : '#000' }}
          prefix={<GlobalOutlined />}
        />
      </Card>
    </Col>
    
  </Row>
)}

        {/* Audit Table */}
        <Card 
          title={<span style={{ color: isDarkMode ? '#fff' : '#000' }}>Upload History & Audit Trail</span>}
          style={{ 
            background: isDarkMode ? '#1f1f1f' : '#fff',
            borderColor: isDarkMode ? '#434343' : '#f0f0f0'
          }}
        >
          <DataTable
            columns={columns}
            data={auditLogs}
            pagination
            paginationPerPage={15}
            paginationRowsPerPageOptions={[15, 30, 50, 100]}
            highlightOnHover
            responsive
            customStyles={customStyles}
            noDataComponent={
              <div style={{ padding: '40px', textAlign: 'center', color: isDarkMode ? '#a0a0a0' : '#666' }}>
                <DatabaseOutlined style={{ fontSize: '48px', marginBottom: '16px' }} />
                <div>No audit logs available</div>
              </div>
            }
          />
        </Card>
      </Content>
    </Layout>
  );
};

export default AdminPage;