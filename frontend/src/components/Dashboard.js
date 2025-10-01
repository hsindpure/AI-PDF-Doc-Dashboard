// frontend/src/components/Dashboard.js
import React, { useState, useEffect, useRef } from 'react';
import { 
  Layout, 
  Typography, 
  Button, 
  Row, 
  Col, 
  Card, 
  Space, 
  Statistic, 
  Switch,
  Spin,
  Alert,
  message,
  Tag,
  Tabs
} from 'antd';
import { 
  ArrowLeftOutlined, 
  DownloadOutlined,
  SunOutlined,
  MoonOutlined,
  BarChartOutlined,
  FileAddOutlined,
  ReloadOutlined,
  TableOutlined,
  DatabaseOutlined,
  WarningOutlined,
  BulbOutlined,
  FilePdfOutlined
} from '@ant-design/icons';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import ChartContainer from './ChartContainer';
import DataTableComponent from './DataTable';
import { apiService } from '../services/api';

const { Header, Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const Dashboard = ({ sessionId, fileInfo, selectedFields, onBack, onAdmin, onNewFile, onToggleTheme, isDarkMode }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [tableData, setTableData] = useState(null);
  const [activeTab, setActiveTab] = useState('1');
  const [exportingPDF, setExportingPDF] = useState(false);
  const dashboardRef = useRef(null);

  useEffect(() => {
    if (sessionId) {
      loadDashboard();
    }
  }, [sessionId]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
  
      console.log('Loading dashboard for session:', sessionId);
      console.log('Selected fields:', selectedFields);
  
      // Load dashboard data with selected fields
      const dashboardResult = await apiService.generateDashboard(sessionId, selectedFields);
      
      if (dashboardResult.success) {
        setDashboardData(dashboardResult.dashboard);
      }
  
      // Load table data
      const tableResult = await apiService.getTableData(sessionId);
      
      if (tableResult.success) {
        // Filter table data based on selected fields
        const filteredHighQuality = tableResult.data.highQuality.map(row => {
          const filtered = {};
          [...(selectedFields?.measures || []), ...(selectedFields?.dimensions || [])].forEach(field => {
            if (row.hasOwnProperty(field)) {
              filtered[field] = row[field];
            }
          });
          return filtered;
        });
  
        setTableData({
          ...tableResult.data,
          highQuality: filteredHighQuality
        });
      }
  
      message.success('Dashboard loaded successfully!');
  
    } catch (error) {
      console.error('Dashboard loading error:', error);
      setError(error.message || 'Failed to load dashboard');
      message.error('Failed to load dashboard: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const exportDashboard = () => {
    try {
      const exportData = {
        ...dashboardData,
        tableData: tableData,
        metadata: {
          exportDate: new Date().toISOString(),
          fileName: fileInfo?.fileName,
          sessionId: sessionId
        }
      };
      
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `dashboard-${fileInfo?.fileName || 'export'}-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      message.success('Dashboard exported successfully!');
    } catch (error) {
      message.error('Failed to export dashboard');
    }
  };

  const exportToPDF = async () => {
    if (!dashboardRef.current) {
      message.error('Dashboard content not found');
      return;
    }

    try {
      setExportingPDF(true);
      message.loading({ content: 'Generating PDF...', key: 'pdf-export', duration: 0 });

      // Temporarily switch to dashboard tab if not already there
      const originalTab = activeTab;
      if (activeTab !== '1') {
        setActiveTab('1');
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Get the dashboard content
      const element = dashboardRef.current;
      
      // Configure html2canvas options
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: isDarkMode ? '#141414' : '#f0f2f5',
        logging: false,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      });

      // Calculate PDF dimensions
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Add additional pages if content is longer than one page
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Add metadata
      pdf.setProperties({
        title: `Dashboard - ${fileInfo?.fileName || 'Export'}`,
        subject: 'AI Generated Dashboard',
        author: 'AI Dashboard Pro',
        creator: 'AI Dashboard Pro'
      });

      // Save PDF
      const fileName = `dashboard-${fileInfo?.fileName || 'export'}-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);

      message.success({ content: 'PDF exported successfully!', key: 'pdf-export' });

      // Restore original tab
      if (originalTab !== '1') {
        setActiveTab(originalTab);
      }

    } catch (error) {
      console.error('PDF export error:', error);
      message.error({ content: 'Failed to export PDF: ' + error.message, key: 'pdf-export' });
    } finally {
      setExportingPDF(false);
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
        <div style={{ textAlign: 'center' }}>
          <Spin size="large" />
          <Title level={4} style={{ marginTop: '16px', color: isDarkMode ? '#fff' : '#000' }}>
            Generating your AI dashboard...
          </Title>
          <Text style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}>
            AI is creating intelligent visualizations from your document data
          </Text>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: isDarkMode ? '#141414' : '#f0f2f5',
        padding: '24px'
      }}>
        <Alert
          message="Dashboard Error"
          description={error}
          type="error"
          showIcon
          style={{ maxWidth: '600px' }}
          action={
            <Space>
              <Button size="small" onClick={loadDashboard}>
                Retry
              </Button>
              <Button size="small" onClick={onBack}>
                Back to Upload
              </Button>
            </Space>
          }
        />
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
            <BarChartOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
            <div style={{display:'flex', flexDirection: 'column'}}>
              <Title level={4} style={{ margin: 0, color: isDarkMode ? '#fff' : '#000' }}>
                {fileInfo?.fileName || 'AI Dashboard'}
              </Title>
              <Text style={{ fontSize: '12px', color: isDarkMode ? '#a0a0a0' : '#666' }}>
                Generated from document analysis
              </Text>
            </div>
          </div>
        </div>

        <Space>
          <Button 
            icon={<ReloadOutlined />}
            onClick={loadDashboard}
            title="Refresh Dashboard"
          >
            Refresh
          </Button>

          <Button 
            icon={<DatabaseOutlined />}
            onClick={onAdmin}
          >
            Admin
          </Button>
          
          <Button 
            icon={<FilePdfOutlined />}
            onClick={exportToPDF}
            loading={exportingPDF}
          >
            Export PDF
          </Button>

          {/* <Button 
            icon={<DownloadOutlined />}
            onClick={exportDashboard}
          >
            Export JSON
          </Button> */}
          
          <Button 
            icon={<FileAddOutlined />}
            onClick={onNewFile}
          >
            New Document
          </Button>
        </Space>
      </Header>

      {/* Content */}
      <Content style={{ padding: '24px' }}>
        <div ref={dashboardRef}>
          <Tabs activeKey={activeTab} onChange={setActiveTab} size="large">
            {/* Dashboard Tab */}
            <TabPane 
              tab={
                <span>
                  <BarChartOutlined />
                  Dashboard
                </span>
              } 
              key="1"
            >
              {dashboardData && (
                <>
                  {/* KPI Cards */}
                  {dashboardData.kpis && dashboardData.kpis.length > 0 && (
                    <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                      {dashboardData.kpis.map((kpi, index) => (
                        <Col xs={24} sm={12} lg={6} key={index}>
                          <Card 
                            size="small"
                            style={{ 
                              background: isDarkMode ? '#1f1f1f' : '#fff',
                              borderColor: isDarkMode ? '#434343' : '#f0f0f0'
                            }}
                            hoverable
                          >
                            <Statistic
                              title={
                                <span style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}>
                                  {kpi.name}
                                </span>
                              }
                              value={kpi.formattedValue}
                              valueStyle={{ 
                                color: isDarkMode ? '#fff' : '#000',
                                fontSize: '24px',
                                fontWeight: 'bold'
                              }}
                            />
                            <Text style={{ 
                              fontSize: '11px', 
                              color: isDarkMode ? '#a0a0a0' : '#999'
                            }}>
                              {kpi.calculation} of {kpi.column}
                            </Text>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  )}

                  {/* Charts */}
                  {dashboardData.charts && dashboardData.charts.length > 0 && (
                    <Row gutter={[16, 16]}>
                      {dashboardData.charts.map((chart, index) => (
                        <Col xs={24} lg={12} key={index}>
                          <Card 
                            title={
                              <span style={{ color: isDarkMode ? '#fff' : '#000' }}>
                                {chart.title}
                              </span>
                            }
                            style={{ 
                              background: isDarkMode ? '#1f1f1f' : '#fff',
                              borderColor: isDarkMode ? '#434343' : '#f0f0f0'
                            }}
                            headStyle={{ 
                              background: isDarkMode ? '#262626' : '#fafafa',
                              borderBottomColor: isDarkMode ? '#434343' : '#f0f0f0'
                            }}
                            hoverable
                          >
                            <ChartContainer 
                              chart={chart}
                              isDarkMode={isDarkMode}
                              height={300}
                            />
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  )}

                  {/* Summary and Insights */}
                  {dashboardData.insights && dashboardData.insights.length > 0 && dashboardData.summary && (
                    <Card 
                      style={{ 
                        marginBottom: '24px',
                        marginTop: '24px',
                        background: isDarkMode ? '#1f1f1f' : '#fff',
                        borderColor: isDarkMode ? '#434343' : '#f0f0f0'
                      }}
                    >
                      <Title level={5} style={{ color: isDarkMode ? '#fff' : '#000', marginBottom: '12px' }}>
                        Dashboard Summary
                      </Title>
                      <Paragraph style={{ color: isDarkMode ? '#a0a0a0' : '#666', marginBottom: 0 }}>
                        {dashboardData.summary}
                      </Paragraph>
                      
                      <Paragraph style={{ color: isDarkMode ? '#a0a0a0' : '#666', marginBottom: 0 }}>
                        <ul style={{ 
                          color: isDarkMode ? '#a0a0a0' : '#666',
                          marginBottom: 0,
                          paddingLeft: '20px'
                        }}>
                          {dashboardData.insights.map((insight, index) => (
                            <li key={index} style={{ marginBottom: '12px', fontSize: '14px' }}>
                              {insight}
                            </li>
                          ))}
                        </ul>
                      </Paragraph>

                  
                    </Card>

               
                    
                  )}

                  <Card 
                      style={{ 
                        marginBottom: '24px',
                        marginTop: '24px',
                        background: isDarkMode ? '#1f1f1f' : '#fff',
                        borderColor: isDarkMode ? '#434343' : '#f0f0f0'
                      }}
                    >

                                                
                              {tableData && tableData.highQuality && (
                                        <DataTableComponent 
                                          data={tableData.highQuality}
                                          title={`Structured Data (${tableData.totalRecords} records)`}
                                          isDarkMode={isDarkMode}
                                        />
                                      )}
                    </Card>
                </>
              )}
            </TabPane>

            {/* Data Table Tab */}
            {/* <TabPane 
              tab={
                <span>
                  <TableOutlined />
                  Data Table
                </span>
              } 
              key="2"
            >
              {tableData && tableData.highQuality && (
                <DataTableComponent 
                  data={tableData.highQuality}
                  title={`Structured Data (${tableData.totalRecords} records)`}
                  isDarkMode={isDarkMode}
                />
              )}
            </TabPane> */}

            {/* Low Quality Data Tab */}
            <TabPane 
              tab={
                <span>
                  <WarningOutlined />
                  Low Quality Data
                  {tableData && tableData.failedRecords > 0 && (
                    <Tag color="orange" style={{ marginLeft: '8px' }}>
                      {tableData.failedRecords}
                    </Tag>
                  )}
                </span>
              } 
              key="3"
            >
              {tableData && tableData.lowQuality && tableData.lowQuality.length > 0 ? (
                <>
                  <Alert
                    message="Low Quality Data"
                    description="These records failed AI analysis or have low confidence scores. Review them manually for potential inclusion or correction."
                    type="warning"
                    showIcon
                    style={{ marginBottom: '24px' }}
                  />
                  <DataTableComponent 
                    data={tableData.lowQuality}
                    title={`Failed Analysis Data (${tableData.failedRecords} records)`}
                    isDarkMode={isDarkMode}
                    isLowQuality={true}
                  />
                </>
              ) : (
                <Card style={{ 
                  textAlign: 'center', 
                  padding: '60px 20px',
                  background: isDarkMode ? '#1f1f1f' : '#fff',
                  borderColor: isDarkMode ? '#434343' : '#f0f0f0'
                }}>
                  <WarningOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: '16px' }} />
                  <Title level={4} style={{ color: isDarkMode ? '#fff' : '#000' }}>
                    No Low Quality Data Found
                  </Title>
                  <Text style={{ color: isDarkMode ? '#a0a0a0' : '#666' }}>
                    All extracted data passed quality checks with high confidence scores
                  </Text>
                </Card>
              )}
            </TabPane>
          </Tabs>
        </div>
      </Content>
    </Layout>
  );
};

export default Dashboard;