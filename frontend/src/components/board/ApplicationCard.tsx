import React from 'react';
import { Card, Rate, Tag, Button } from 'antd';
import { EnvironmentOutlined, EditOutlined } from '@ant-design/icons';
import { useDraggable } from '@dnd-kit/core';
import { useNavigate } from 'react-router-dom';
import type { JobApplication } from '../../types';

interface ApplicationCardProps {
  application: JobApplication;
  onEdit: (application: JobApplication) => void;
}

const ApplicationCard: React.FC<ApplicationCardProps> = ({ application, onEdit }) => {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: application.id,
  });

  const style: React.CSSProperties = {
    marginBottom: 8,
    cursor: 'grab',
    opacity: isDragging ? 0.5 : 1,
    transform: transform
      ? `translate(${transform.x}px, ${transform.y}px)`
      : undefined,
    zIndex: isDragging ? 1000 : undefined,
  };

  const handleClick = (_e: React.MouseEvent) => {
    if (!isDragging) {
      navigate(`/applications/${application.id}`);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(application);
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <Card
        size="small"
        hoverable
        onClick={handleClick}
        styles={{
          body: { padding: 12 },
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
            {application.companyName}
          </div>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={handleEdit}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ flexShrink: 0, marginTop: -4, marginRight: -8 }}
          />
        </div>
        <div style={{ fontSize: 13, color: '#595959', marginBottom: 6 }}>
          {application.jobTitle}
        </div>
        {application.location && (
          <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 6 }}>
            <EnvironmentOutlined style={{ marginRight: 4 }} />
            {application.location}
          </div>
        )}
        {application.excitementRating != null && application.excitementRating > 0 && (
          <div style={{ marginBottom: 6 }}>
            <Rate
              disabled
              value={application.excitementRating}
              style={{ fontSize: 12 }}
            />
          </div>
        )}
        {application.source && (
          <Tag color="blue" style={{ fontSize: 11 }}>
            {application.source}
          </Tag>
        )}
      </Card>
    </div>
  );
};

export default ApplicationCard;
