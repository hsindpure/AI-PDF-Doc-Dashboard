// frontend/src/components/DimensionSelector.js
import React, { useState, useEffect } from "react";
import { 
    Layout, 
    Typography, 
    Button, 
    Card, 
    Checkbox,
    Row,
    Col,
    Space,
    Divider,
    Alert,
    Spin,
    message,
    Tag  // ADD THIS
  } from 'antd';
import {
  ArrowLeftOutlined,
  BarChartOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const DimensionSelector = ({ sessionId, fileInfo, onBack, onGenerateDashboard, isDarkMode }) => {
    const [loading, setLoading] = useState(true);
    const [schema, setSchema] = useState(null);
    const [failedData, setFailedData] = useState([]);  // MAKE SURE THIS EXISTS
    const [selectedDimensions, setSelectedDimensions] = useState([]);
    const [selectedMeasures, setSelectedMeasures] = useState([]);
    const [error, setError] = useState(null);

  useEffect(() => {
    loadSchema();
  }, [sessionId]);

  const loadSchema = async () => {
    try {
        setLoading(true);
        const response = await fetch(`http://localhost:5000/api/session/${sessionId}`, {
          credentials: 'include'
        });
        const result = await response.json();
        
        if (result.success && result.data.schema) {
          setSchema(result.data.schema);
          setFailedData(result.data.lowQualityData || []); // ADD THIS LINE
          
          // Auto-select all by default
          setSelectedDimensions(result.data.schema.dimensions.map(d => d.name));
          setSelectedMeasures(result.data.schema.measures.map(m => m.name));
        } else {
          setError('Failed to load data schema');
        }
      } catch (error) {
        setError('Error loading schema: ' + error.message);
        message.error('Failed to load data schema');
      } finally {
        setLoading(false);
      }
  };

  const handleDimensionChange = (checkedValues) => {
    setSelectedDimensions(checkedValues);
  };

  const handleMeasureChange = (checkedValues) => {
    setSelectedMeasures(checkedValues);
  };

  const handleGenerate = () => {
    if (selectedDimensions.length === 0 && selectedMeasures.length === 0) {
      message.warning("Please select at least one dimension or measure");
      return;
    }

    onGenerateDashboard({
      dimensions: selectedDimensions,
      measures: selectedMeasures,
    });
  };

  const canGenerate =
    selectedDimensions.length > 0 || selectedMeasures.length > 0;

  if (loading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: isDarkMode ? "#141414" : "#f0f2f5",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: isDarkMode ? "#141414" : "#f0f2f5",
        }}
      >
        <Alert
          message="Error"
          description={error}
          type="error"
          showIcon
          action={
            <Button size="small" onClick={onBack}>
              Back to Upload
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <Layout
      style={{
        minHeight: "100vh",
        background: isDarkMode ? "#141414" : "#f0f2f5",
      }}
    >
      <Header
        style={{
          background: isDarkMode ? "#001529" : "#fff",
          borderBottom: `1px solid ${isDarkMode ? "#434343" : "#f0f0f0"}`,
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={onBack}
            style={{ color: isDarkMode ? "#fff" : "#000" }}
          >
            Back
          </Button>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <BarChartOutlined style={{ fontSize: "24px", color: "#1890ff" }} />
            <div style={{display:'flex', flexDirection: 'column'}}>
              <Title
                level={4}
                style={{ margin: 0, color: isDarkMode ? "#fff" : "#000" }}
              >
                Select Data Fields
              </Title>
              <Text
                style={{
                  fontSize: "12px",
                  color: isDarkMode ? "#a0a0a0" : "#666",
                }}
              >
                Choose dimensions and measures for your dashboard
              </Text>
            </div>
          </div>
        </div>
      </Header>

      <Content
        style={{
          padding: "48px 24px",
          maxWidth: "900px",
          margin: "0 auto",
          width: "100%",
        }}
      >
        <Card
          style={{
            background: isDarkMode ? "#1f1f1f" : "#fff",
            borderColor: isDarkMode ? "#434343" : "#f0f0f0",
            marginBottom: "24px",
          }}
        >
          <Alert
            message="Data Analysis Complete"
            description={`Extracted ${
              schema?.measures?.length || 0
            } numerical measures and ${
              schema?.dimensions?.length || 0
            } dimensions from "${fileInfo?.fileName}"`}
            type="success"
            showIcon
            style={{ marginBottom: "24px" }}
          />
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Card
                title={
                  <span style={{ color: isDarkMode ? "#fff" : "#000" }}>
                    Measures (Numerical)
                  </span>
                }
                size="small"
                style={{
                  background: isDarkMode ? "#262626" : "#fafafa",
                  borderColor: isDarkMode ? "#434343" : "#f0f0f0",
                  height: "100%",
                }}
              >
                {schema?.measures && schema.measures.length > 0 ? (
                  <Checkbox.Group
                    value={selectedMeasures}
                    onChange={handleMeasureChange}
                    style={{ width: "100%" }}
                  >
                    <Space direction="vertical" style={{ width: "100%" }}>
                      {schema.measures.map((measure, index) => (
                        <Checkbox
                          key={index}
                          value={measure.name}
                          style={{ color: isDarkMode ? "#fff" : "#000" }}
                        >
                          {measure.name
                            .replace(/[_-]/g, " ")
                            .replace(/\b\w/g, (l) => l.toUpperCase())}
                          <Text
                            style={{
                              fontSize: "11px",
                              color: isDarkMode ? "#a0a0a0" : "#999",
                              marginLeft: "8px",
                            }}
                          >
                            ({measure.type})
                          </Text>
                        </Checkbox>
                      ))}
                    </Space>
                  </Checkbox.Group>
                ) : (
                  <Text style={{ color: isDarkMode ? "#a0a0a0" : "#666" }}>
                    No measures found
                  </Text>
                )}
              </Card>
            </Col>

            <Col xs={24} md={12}>
              <Card
                title={
                  <span style={{ color: isDarkMode ? "#fff" : "#000" }}>
                    Dimensions (Categories)
                  </span>
                }
                size="small"
                style={{
                  background: isDarkMode ? "#262626" : "#fafafa",
                  borderColor: isDarkMode ? "#434343" : "#f0f0f0",
                  height: "100%",
                }}
              >
                {schema?.dimensions && schema.dimensions.length > 0 ? (
                  <Checkbox.Group
                    value={selectedDimensions}
                    onChange={handleDimensionChange}
                    style={{ width: "100%" }}
                  >
                    <Space direction="vertical" style={{ width: "100%" }}>
                      {schema.dimensions.map((dimension, index) => (
                        <Checkbox
                          key={index}
                          value={dimension.name}
                          style={{ color: isDarkMode ? "#fff" : "#000" }}
                        >
                          {dimension.name
                            .replace(/[_-]/g, " ")
                            .replace(/\b\w/g, (l) => l.toUpperCase())}
                          <Text
                            style={{
                              fontSize: "11px",
                              color: isDarkMode ? "#a0a0a0" : "#999",
                              marginLeft: "8px",
                            }}
                          >
                            ({dimension.type})
                          </Text>
                        </Checkbox>
                      ))}
                    </Space>
                  </Checkbox.Group>
                ) : (
                  <Text style={{ color: isDarkMode ? "#a0a0a0" : "#666" }}>
                    No dimensions found
                  </Text>
                )}
              </Card>
            </Col>
          </Row>
          <div style={{ textAlign: "center" }}>
            <Space direction="vertical" size="middle">
              <Text style={{ color: isDarkMode ? "#a0a0a0" : "#666" }}>
                Selected: {selectedMeasures.length} measures,{" "}
                {selectedDimensions.length} dimensions
              </Text>

              <Button
                type="primary"
                size="large"
                icon={<CheckCircleOutlined />}
                onClick={handleGenerate}
                disabled={!canGenerate}
                style={{ minWidth: "200px" }}
              >
                Generate Dashboard
              </Button>
            </Space>
          </div>
        
          <Row gutter={24} style={{ marginTop: "24px" }}>
            <Col span={24}>
              <Card
                title={
                  <span style={{ color: isDarkMode ? "#fff" : "#000" }}>
                    Failed Data Analysis
                    {failedData.length > 0 && (
                      <Tag color="orange" style={{ marginLeft: "8px" }}>
                        {failedData.length} items
                      </Tag>
                    )}
                  </span>
                }
                size="small"
                style={{
                  background: isDarkMode ? "#262626" : "#fff9e6",
                  borderColor: isDarkMode ? "#434343" : "#ffe58f",
                }}
              >
                {failedData && failedData.length > 0 ? (
                  <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                    <Space
                      direction="vertical"
                      style={{ width: "100%" }}
                      size="small"
                    >
                      {failedData.map((item, index) => (
                        <Card
                          key={index}
                          size="small"
                          style={{
                            background: isDarkMode ? "#1f1f1f" : "#fff",
                            borderColor: isDarkMode ? "#434343" : "#f0f0f0",
                          }}
                        >
                          <Space
                            direction="vertical"
                            size="small"
                            style={{ width: "100%" }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                              }}
                            >
                              <Tag color="orange">{item.type}</Tag>
                              <Text
                                style={{
                                  fontSize: "11px",
                                  color: isDarkMode ? "#a0a0a0" : "#999",
                                }}
                              >
                                {item.length} characters
                              </Text>
                            </div>
                            <Text
                              style={{
                                fontSize: "12px",
                                color: isDarkMode ? "#a0a0a0" : "#666",
                                display: "block",
                                whiteSpace: "pre-wrap",
                                wordBreak: "break-word",
                              }}
                            >
                              {item.content.length > 200
                                ? item.content.substring(0, 200) + "..."
                                : item.content}
                            </Text>
                            <Text
                              style={{
                                fontSize: "11px",
                                color: "#fa8c16",
                                fontStyle: "italic",
                              }}
                            >
                              Reason: {item.reason}
                            </Text>
                          </Space>
                        </Card>
                      ))}
                    </Space>
                  </div>
                ) : (
                  <Text style={{ color: isDarkMode ? "#52c41a" : "#52c41a" }}>
                    ✓ All data successfully analyzed - no failed records
                  </Text>
                )}
              </Card>
            </Col>
          </Row>
          <Divider />
          
        </Card>
      </Content>
    </Layout>
  );
};

export default DimensionSelector;
