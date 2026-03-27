import React from 'react';
import { Empty } from 'antd';
import { useDroppable } from '@dnd-kit/core';
import type { Stage, JobApplication } from '../../types';
import ApplicationCard from './ApplicationCard';

interface BoardColumnProps {
  stage: Stage;
  applications: JobApplication[];
  onEditApplication: (application: JobApplication) => void;
}

const BoardColumn: React.FC<BoardColumnProps> = ({ stage, applications, onEditApplication }) => {
  const { isOver, setNodeRef } = useDroppable({
    id: stage.id,
  });

  return (
    <div
      style={{
        width: 280,
        minWidth: 280,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: isOver ? '#e6f7ff' : '#f0f2f5',
        borderRadius: 8,
        marginRight: 12,
        maxHeight: '100%',
        transition: 'background-color 0.2s ease',
      }}
    >
      <div
        style={{
          padding: '12px 16px',
          fontWeight: 600,
          fontSize: 14,
          borderBottom: '1px solid #d9d9d9',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span>{stage.name}</span>
        <span
          style={{
            backgroundColor: '#1890ff',
            color: '#fff',
            borderRadius: 10,
            padding: '1px 8px',
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          {applications.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 8,
          minHeight: 100,
        }}
      >
        {applications.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No applications"
            style={{ marginTop: 24 }}
          />
        ) : (
          applications.map((app) => (
            <ApplicationCard key={app.id} application={app} onEdit={onEditApplication} />
          ))
        )}
      </div>
    </div>
  );
};

export default BoardColumn;
