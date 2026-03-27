import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, Layout, Typography, Menu } from 'antd';
import { DashboardOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import Board from './components/board/Board';
import ApplicationDetail from './components/application/ApplicationDetail';
import PipelineSettings from './components/pipeline/PipelineSettings';

const { Header, Content } = Layout;

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { key: '/', icon: <DashboardOutlined />, label: 'Board' },
    { key: '/settings/pipelines', icon: <SettingOutlined />, label: 'Pipelines' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', padding: '0 24px' }}>
        <Typography.Title level={4} style={{ color: 'white', margin: '0 24px 0 0' }}>
          Job Hunter
        </Typography.Title>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ flex: 1 }}
        />
      </Header>
      <Content style={{ padding: '24px', background: '#f5f5f5' }}>
        <Routes>
          <Route path="/" element={<Board />} />
          <Route path="/applications/:id" element={<ApplicationDetail />} />
          <Route path="/settings/pipelines" element={<PipelineSettings />} />
        </Routes>
      </Content>
    </Layout>
  );
}

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6,
        },
      }}
    >
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
