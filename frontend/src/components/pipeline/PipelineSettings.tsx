import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Popconfirm,
  message,
  Space,
  Typography,
  Tag,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { pipelineApi } from '../../services/api';
import type { PipelineTemplate, Stage } from '../../types';

const { Title, Text } = Typography;
const { Option } = Select;

const PipelineSettings: React.FC = () => {
  const [pipelines, setPipelines] = useState<PipelineTemplate[]>([]);
  const [selectedPipelineId, setSelectedPipelineId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Pipeline modal state
  const [pipelineModalOpen, setPipelineModalOpen] = useState(false);
  const [editingPipeline, setEditingPipeline] = useState<PipelineTemplate | null>(null);
  const [pipelineForm] = Form.useForm();

  // Stage modal state
  const [stageModalOpen, setStageModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<Stage | null>(null);
  const [stageForm] = Form.useForm();

  const fetchPipelines = useCallback(async () => {
    setLoading(true);
    try {
      const data = await pipelineApi.getAll();
      setPipelines(data);
      if (!selectedPipelineId) {
        const defaultPipeline = data.find((p) => p.isDefault) || data[0];
        if (defaultPipeline) {
          setSelectedPipelineId(defaultPipeline.id);
        }
      }
    } catch {
      message.error('Failed to load pipeline templates');
    } finally {
      setLoading(false);
    }
  }, [selectedPipelineId]);

  useEffect(() => {
    fetchPipelines();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedPipeline = pipelines.find((p) => p.id === selectedPipelineId) || null;

  const sortedStages = selectedPipeline
    ? [...selectedPipeline.stages].sort((a, b) => a.displayOrder - b.displayOrder)
    : [];

  // ── Pipeline CRUD ──

  const openCreatePipelineModal = () => {
    setEditingPipeline(null);
    pipelineForm.resetFields();
    pipelineForm.setFieldsValue({ name: '', isDefault: false });
    setPipelineModalOpen(true);
  };

  const openEditPipelineModal = () => {
    if (!selectedPipeline) return;
    setEditingPipeline(selectedPipeline);
    pipelineForm.setFieldsValue({
      name: selectedPipeline.name,
      isDefault: selectedPipeline.isDefault,
    });
    setPipelineModalOpen(true);
  };

  const handlePipelineSubmit = async () => {
    try {
      const values = await pipelineForm.validateFields();
      if (editingPipeline) {
        await pipelineApi.update(editingPipeline.id, values);
        message.success('Pipeline updated');
      } else {
        const created = await pipelineApi.create(values);
        setSelectedPipelineId(created.id);
        message.success('Pipeline created');
      }
      setPipelineModalOpen(false);
      await fetchPipelines();
    } catch {
      // validation or API error
    }
  };

  const handleDeletePipeline = async () => {
    if (!selectedPipeline) return;
    try {
      await pipelineApi.delete(selectedPipeline.id);
      message.success('Pipeline deleted');
      setSelectedPipelineId(null);
      const data = await pipelineApi.getAll();
      setPipelines(data);
      const defaultP = data.find((p) => p.isDefault) || data[0];
      if (defaultP) setSelectedPipelineId(defaultP.id);
    } catch {
      message.error('Failed to delete pipeline');
    }
  };

  // ── Stage CRUD ──

  const openAddStageModal = () => {
    setEditingStage(null);
    stageForm.resetFields();
    const maxOrder = sortedStages.length > 0
      ? Math.max(...sortedStages.map((s) => s.displayOrder))
      : 0;
    stageForm.setFieldsValue({
      name: '',
      displayOrder: maxOrder + 1,
      description: '',
    });
    setStageModalOpen(true);
  };

  const openEditStageModal = (stage: Stage) => {
    setEditingStage(stage);
    stageForm.setFieldsValue({
      name: stage.name,
      displayOrder: stage.displayOrder,
      description: stage.description || '',
    });
    setStageModalOpen(true);
  };

  const handleStageSubmit = async () => {
    if (!selectedPipelineId) return;
    try {
      const values = await stageForm.validateFields();
      const payload = {
        name: values.name,
        displayOrder: values.displayOrder,
        description: values.description || undefined,
      };
      if (editingStage) {
        await pipelineApi.updateStage(editingStage.id, payload);
        message.success('Stage updated');
      } else {
        await pipelineApi.addStage(selectedPipelineId, payload);
        message.success('Stage added');
      }
      setStageModalOpen(false);
      await fetchPipelines();
    } catch {
      // validation or API error
    }
  };

  const handleDeleteStage = async (stageId: string) => {
    try {
      await pipelineApi.deleteStage(stageId);
      message.success('Stage deleted');
      await fetchPipelines();
    } catch {
      message.error('Failed to delete stage');
    }
  };

  // ── Table columns ──

  const stageColumns = [
    {
      title: 'Order',
      dataIndex: 'displayOrder',
      key: 'displayOrder',
      width: 80,
      sorter: (a: Stage, b: Stage) => a.displayOrder - b.displayOrder,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text: string | null) => text || <Text type="secondary">--</Text>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      render: (_: unknown, record: Stage) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => openEditStageModal(record)}
            size="small"
          />
          <Popconfirm
            title="Delete this stage?"
            description="Applications in this stage may be affected."
            onConfirm={() => handleDeleteStage(record.id)}
            okText="Delete"
            okType="danger"
          >
            <Button type="link" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <Title level={3}>
        <SettingOutlined /> Pipeline Settings
      </Title>

      {/* Pipeline selector */}
      <Card style={{ marginBottom: 16 }}>
        <Space wrap style={{ width: '100%', justifyContent: 'space-between' }}>
          <Space>
            <Text strong>Pipeline Template:</Text>
            <Select
              style={{ minWidth: 250 }}
              value={selectedPipelineId}
              onChange={(value) => setSelectedPipelineId(value)}
              loading={loading}
              placeholder="Select a pipeline"
            >
              {pipelines.map((p) => (
                <Option key={p.id} value={p.id}>
                  {p.name} {p.isDefault ? '(Default)' : ''}
                </Option>
              ))}
            </Select>
            {selectedPipeline?.isDefault && (
              <Tag color="blue">Default</Tag>
            )}
          </Space>
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openCreatePipelineModal}
            >
              Create Pipeline
            </Button>
            {selectedPipeline && (
              <>
                <Button icon={<EditOutlined />} onClick={openEditPipelineModal}>
                  Edit Pipeline
                </Button>
                <Popconfirm
                  title="Delete this pipeline?"
                  description="This will remove the pipeline and all its stages."
                  onConfirm={handleDeletePipeline}
                  okText="Delete"
                  okType="danger"
                >
                  <Button danger icon={<DeleteOutlined />}>
                    Delete
                  </Button>
                </Popconfirm>
              </>
            )}
          </Space>
        </Space>
      </Card>

      {/* Stages table */}
      {selectedPipeline && (
        <Card
          title={`Stages for "${selectedPipeline.name}"`}
          extra={
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openAddStageModal}
            >
              Add Stage
            </Button>
          }
        >
          <Table
            columns={stageColumns}
            dataSource={sortedStages}
            rowKey="id"
            pagination={false}
            loading={loading}
            size="middle"
            locale={{ emptyText: 'No stages yet. Click "Add Stage" to get started.' }}
          />
        </Card>
      )}

      {/* Pipeline create/edit modal */}
      <Modal
        title={editingPipeline ? 'Edit Pipeline' : 'Create Pipeline'}
        open={pipelineModalOpen}
        onOk={handlePipelineSubmit}
        onCancel={() => setPipelineModalOpen(false)}
        okText={editingPipeline ? 'Update' : 'Create'}
        destroyOnClose
      >
        <Form form={pipelineForm} layout="vertical">
          <Form.Item
            name="name"
            label="Pipeline Name"
            rules={[{ required: true, message: 'Please enter a pipeline name' }]}
          >
            <Input placeholder="e.g. Standard Application Pipeline" />
          </Form.Item>
          <Form.Item
            name="isDefault"
            label="Set as Default"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
        </Form>
      </Modal>

      {/* Stage create/edit modal */}
      <Modal
        title={editingStage ? 'Edit Stage' : 'Add Stage'}
        open={stageModalOpen}
        onOk={handleStageSubmit}
        onCancel={() => setStageModalOpen(false)}
        okText={editingStage ? 'Update' : 'Add'}
        destroyOnClose
      >
        <Form form={stageForm} layout="vertical">
          <Form.Item
            name="name"
            label="Stage Name"
            rules={[{ required: true, message: 'Please enter a stage name' }]}
          >
            <Input placeholder="e.g. Phone Screen" />
          </Form.Item>
          <Form.Item
            name="displayOrder"
            label="Display Order"
            rules={[{ required: true, message: 'Please enter a display order' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} placeholder="Optional description" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PipelineSettings;
