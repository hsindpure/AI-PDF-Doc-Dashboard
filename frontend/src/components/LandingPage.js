// frontend/src/components/LandingPage.js
import React from 'react';
import { Button, Typography, Row, Col, Card, Space, Switch } from 'antd';
import { 
  RocketOutlined, 
  FileTextOutlined, 
  BarChartOutlined, 
  BulbOutlined,
  SunOutlined,
  MoonOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined,
  SafetyOutlined,
  CloudUploadOutlined
} from '@ant-design/icons';

const { Title, Paragraph, Text } = Typography;

const LandingPage = ({ onGetStarted, onToggleTheme, isDarkMode }) => {
  const features = [
    {
      icon: <CloudUploadOutlined style={{ fontSize: '48px', color: '#1890ff' }} />,
      title: 'Instant Upload & Processing',
      description: 'Drag and drop your PDF or image files. Our system processes them in seconds with advanced OCR and text extraction technology.',
      badge: 'Fast'
    },
    {
      icon: <BulbOutlined style={{ fontSize: '48px', color: '#52c41a' }} />,
      title: 'AI-Powered Intelligence',
      description: 'Advanced LLM analyzes your documents, identifies patterns, and automatically structures unorganized data into actionable insights.',
      badge: 'Smart'
    },
    {
      icon: <BarChartOutlined style={{ fontSize: '48px', color: '#fa8c16' }} />,
      title: 'Beautiful Dashboards',
      description: 'Automatically generated interactive charts, KPIs, and data tables. Export to CSV or JSON for further analysis.',
      badge: 'Visual'
    },
    {
      icon: <SafetyOutlined style={{ fontSize: '48px', color: '#722ed1' }} />,
      title: 'Quality Control',
      description: 'Review extracted data before dashboard creation. Separate high-quality data from unstructured content for manual review.',
      badge: 'Reliable'
    }
  ];

  const stats = [
    { value: '30s', label: 'Average Processing Time' },
    { value: '95%', label: 'Data Accuracy Rate' },
    { value: '50MB', label: 'Max File Size Support' },
    { value: '24/7', label: 'System Availability' }
  ];

  const useCases = [
    {
      title: 'Financial Reports',
      description: 'Convert quarterly reports and financial statements into interactive dashboards',
      icon: '💰'
    },
    {
      title: 'Sales Analytics',
      description: 'Transform sales data sheets into visual performance metrics and trends',
      icon: '📊'
    },
    {
      title: 'Survey Results',
      description: 'Analyze survey responses and generate comprehensive insight reports',
      icon: '📋'
    },
    {
      title: 'Performance Data',
      description: 'Turn performance metrics into actionable KPI dashboards',
      icon: '🎯'
    }
  ];

  return (
    <div style={{ minHeight: '100vh', background: isDarkMode ? '#141414' : '#f0f2f5' }}>
      {/* Navigation Header */}
      <div style={{ 
        padding: '20px 48px', 
        background: isDarkMode ? '#001529' : '#fff',
        borderBottom: `1px solid ${isDarkMode ? '#434343' : '#e8e8e8'}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
          }}>
            <BarChartOutlined style={{ fontSize: '24px', color: '#fff' }} />
          </div>
          <div>
            <Title level={4} style={{ margin: 0, color: isDarkMode ? '#fff' : '#000' }}>
              AI Dashboard Pro
            </Title>
            <Text style={{ fontSize: '12px', color: isDarkMode ? '#a0a0a0' : '#666' }}>
              Transform Documents to Insights
            </Text>
          </div>
        </div>
        {/* <Space size="large">
          <Button type="text" style={{ color: isDarkMode ? '#fff' : '#000' }}>Features</Button>
          <Button type="text" style={{ color: isDarkMode ? '#fff' : '#000' }}>Pricing</Button>
          <Button type="text" style={{ color: isDarkMode ? '#fff' : '#000' }}>Docs</Button>
          <Space>
            <SunOutlined style={{ color: isDarkMode ? '#fff' : '#000' }} />
            <Switch checked={isDarkMode} onChange={onToggleTheme} />
            <MoonOutlined style={{ color: isDarkMode ? '#fff' : '#000' }} />
          </Space>
        </Space> */}
      </div>

      {/* Hero Section */}
      <div style={{ 
        padding: '100px 48px 80px',
        background: isDarkMode 
          ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Background decoration */}
        <div style={{
          position: 'absolute',
          top: '-100px',
          right: '-100px',
          width: '400px',
          height: '400px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          filter: 'blur(60px)'
        }} />
        
        <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <Row gutter={[48, 48]} align="middle">
            <Col xs={24} lg={12}>
              <div style={{ 
                display: 'inline-block',
                background: 'rgba(255, 255, 255, 0.2)',
                padding: '6px 16px',
                borderRadius: '20px',
                marginBottom: '24px'
              }}>
                <Text style={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}>
                  <ThunderboltOutlined /> AI-POWERED SOLUTION
                </Text>
              </div>
              
              <Title level={1} style={{ 
                fontSize: '56px', 
                marginBottom: '24px', 
                color: '#fff',
                lineHeight: '1.2',
                fontWeight: '800'
              }}>
                Turn Documents Into
                <br />
                <span style={{ 
                  background: 'linear-gradient(90deg, #fff 0%, #a8edea 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  Intelligent Dashboards
                </span>
              </Title>
              
              <Paragraph style={{ 
                fontSize: '20px', 
                marginBottom: '40px', 
                color: 'rgba(255, 255, 255, 0.9)',
                lineHeight: '1.8',
                maxWidth: '500px'
              }}>
                Upload PDFs or images with numerical data. Our AI extracts, analyzes, and creates interactive dashboards automatically - no manual work required.
              </Paragraph>

              <Space size="large">
                <Button 
                  type="primary" 
                  size="large" 
                  icon={<RocketOutlined />}
                  onClick={onGetStarted}
                  style={{ 
                    height: '56px', 
                    fontSize: '18px', 
                    padding: '0 40px',
                    borderRadius: '8px',
                    background: '#fff',
                    color: '#667eea',
                    border: 'none',
                    fontWeight: 'bold',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.2)'
                  }}
                >
                Get Started
                </Button>

              </Space>

              {/* Stats Row */}
              <Row gutter={24} style={{ marginTop: '48px' }}>
                {stats.map((stat, index) => (
                  <Col span={6} key={index}>
                    <div style={{ textAlign: 'center' }}>
                      <Title level={3} style={{ color: '#fff', margin: 0 }}>
                        {stat.value}
                      </Title>
                      <Text style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '12px' }}>
                        {stat.label}
                      </Text>
                    </div>
                  </Col>
                ))}
              </Row>
            </Col>
            
            <Col xs={24} lg={12}>
              <div style={{
                background: isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.15)',
                borderRadius: '24px',
                padding: '32px',
                backdropFilter: 'blur(10px)',
                border: `1px solid ${isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.3)'}`,
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
              }}>
                <img 
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Crect fill='%23f0f2f5' width='800' height='600'/%3E%3Ctext x='400' y='300' text-anchor='middle' font-size='24' fill='%23999'%3EDashboard Preview%3C/text%3E%3Crect x='50' y='100' width='200' height='120' fill='%23fff' stroke='%23ddd' stroke-width='2' rx='8'/%3E%3Crect x='300' y='100' width='200' height='120' fill='%23fff' stroke='%23ddd' stroke-width='2' rx='8'/%3E%3Crect x='550' y='100' width='200' height='120' fill='%23fff' stroke='%23ddd' stroke-width='2' rx='8'/%3E%3Crect x='50' y='250' width='350' height='250' fill='%23fff' stroke='%23ddd' stroke-width='2' rx='8'/%3E%3Crect x='450' y='250' width='300' height='250' fill='%23fff' stroke='%23ddd' stroke-width='2' rx='8'/%3E%3C/svg%3E"
                  alt="Dashboard Preview"
                  style={{ width: '100%', borderRadius: '16px' }}
                />
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* Features Section */}
      <div style={{ padding: '100px 48px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <Title level={2} style={{ 
            fontSize: '42px',
            marginBottom: '16px', 
            color: isDarkMode ? '#fff' : '#000',
            fontWeight: '700'
          }}>
            Powerful Features Built for Efficiency
          </Title>
          <Paragraph style={{ 
            fontSize: '18px',
            color: isDarkMode ? '#a0a0a0' : '#666',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            Everything you need to transform your documents into actionable insights
          </Paragraph>
        </div>
        
        <Row gutter={[32, 32]}>
          {features.map((feature, index) => (
            <Col xs={24} md={12} key={index}>
              <Card 
                hoverable
                style={{ 
                  height: '100%',
                  background: isDarkMode ? '#1f1f1f' : '#fff',
                  borderColor: isDarkMode ? '#434343' : '#f0f0f0',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: 'none',
                  padding: '32px' ,
                  boxShadow: isDarkMode 
                    ? '0 4px 12px rgba(0,0,0,0.3)'
                    : '0 4px 12px rgba(0,0,0,0.08)'
                }}
                
              >
                <div style={{ position: 'relative' }}>
                  <div style={{
                    position: 'absolute',
                    top: '-10px',
                    right: '-10px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: '#fff',
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 'bold'
                  }}>
                    {feature.badge}
                  </div>
                  
                  <div style={{ marginBottom: '24px' }}>
                    {feature.icon}
                  </div>
                  
                  <Title level={4} style={{ 
                    marginBottom: '16px', 
                    color: isDarkMode ? '#fff' : '#000',
                    fontSize: '22px'
                  }}>
                    {feature.title}
                  </Title>
                  
                  <Paragraph style={{ 
                    color: isDarkMode ? '#a0a0a0' : '#666', 
                    marginBottom: 0,
                    lineHeight: '1.8',
                    fontSize: '15px'
                  }}>
                    {feature.description}
                  </Paragraph>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </div>


      {/* Footer */}
      <div style={{ 
        padding: '48px',
        textAlign: 'center',
        background: isDarkMode ? '#000' : '#001529',
        borderTop: `1px solid ${isDarkMode ? '#434343' : '#16213e'}`
      }}>
        <Space direction="vertical" size="small">
          <Text style={{ color: 'rgba(255, 255, 255, 0.65)' }}>
          Pdf to Dashboard convertor using AI Analysis
          </Text>
     
        </Space>
      </div>
    </div>
  );
};

export default LandingPage;