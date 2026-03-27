import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Input, Button, Spin, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { DndContext, type DragEndEvent } from '@dnd-kit/core';
import { pipelineApi, applicationApi } from '../../services/api';
import type { PipelineTemplate, JobApplication } from '../../types';
import BoardColumn from './BoardColumn';
import CreateApplicationModal from './CreateApplicationModal';
import EditApplicationModal from '../application/EditApplicationModal';

const Board: React.FC = () => {
  const [pipeline, setPipeline] = useState<PipelineTemplate | null>(null);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState<JobApplication | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [pipelines, apps] = await Promise.all([
        pipelineApi.getAll(),
        applicationApi.getAll(),
      ]);

      const defaultPipeline =
        pipelines.find((p) => p.isDefault) || pipelines[0] || null;
      setPipeline(defaultPipeline);
      setApplications(apps);
    } catch {
      message.error('Failed to load board data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const stages = useMemo(() => {
    if (!pipeline) return [];
    return [...pipeline.stages].sort((a, b) => a.displayOrder - b.displayOrder);
  }, [pipeline]);

  const filteredApplications = useMemo(() => {
    if (!searchText.trim()) return applications;
    const query = searchText.toLowerCase();
    return applications.filter(
      (app) =>
        app.companyName.toLowerCase().includes(query) ||
        app.jobTitle.toLowerCase().includes(query) ||
        (app.location && app.location.toLowerCase().includes(query))
    );
  }, [applications, searchText]);

  const applicationsByStage = useMemo(() => {
    const map: Record<string, JobApplication[]> = {};
    for (const stage of stages) {
      map[stage.id] = [];
    }
    for (const app of filteredApplications) {
      const stageId = app.currentStage.id;
      if (map[stageId]) {
        map[stageId].push(app);
      } else {
        // Application is in a stage not in the current pipeline; skip or put in first column
        if (stages.length > 0) {
          map[stages[0].id].push(app);
        }
      }
    }
    return map;
  }, [filteredApplications, stages]);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const applicationId = active.id as string;
      const newStageId = over.id as string;

      const app = applications.find((a) => a.id === applicationId);
      if (!app || app.currentStage.id === newStageId) return;

      const targetStage = stages.find((s) => s.id === newStageId);
      if (!targetStage) return;

      // Optimistic update
      setApplications((prev) =>
        prev.map((a) =>
          a.id === applicationId ? { ...a, currentStage: targetStage } : a
        )
      );

      try {
        await applicationApi.changeStage(applicationId, newStageId);
      } catch {
        message.error('Failed to move application');
        // Revert on failure
        setApplications((prev) =>
          prev.map((a) => (a.id === applicationId ? app : a))
        );
      }
    },
    [applications, stages]
  );

  const handleCreateSuccess = useCallback(() => {
    setModalOpen(false);
    fetchData();
  }, [fetchData]);

  const handleEditSuccess = useCallback((updated: JobApplication) => {
    setEditingApplication(null);
    setApplications((prev) =>
      prev.map((a) => (a.id === updated.id ? updated : a))
    );
  }, []);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '80vh',
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '16px 0',
          flexShrink: 0,
        }}
      >
        <Input.Search
          placeholder="Search applications..."
          allowClear
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ maxWidth: 320 }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModalOpen(true)}
        >
          New Application
        </Button>
      </div>

      {/* Board */}
      <DndContext onDragEnd={handleDragEnd}>
        <div
          style={{
            flex: 1,
            display: 'flex',
            overflowX: 'auto',
            overflowY: 'hidden',
            paddingBottom: 16,
          }}
        >
          {stages.map((stage) => (
            <BoardColumn
              key={stage.id}
              stage={stage}
              applications={applicationsByStage[stage.id] || []}
              onEditApplication={setEditingApplication}
            />
          ))}
        </div>
      </DndContext>

      {/* Create Modal */}
      <CreateApplicationModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSuccess={handleCreateSuccess}
        stages={stages}
      />

      {/* Edit Modal */}
      {editingApplication && (
        <EditApplicationModal
          open={!!editingApplication}
          onCancel={() => setEditingApplication(null)}
          onSuccess={handleEditSuccess}
          application={editingApplication}
        />
      )}
    </div>
  );
};

export default Board;
