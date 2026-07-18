import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiChevronRight, FiChevronDown } from 'react-icons/fi';
import { ProfileAvatar } from '@/components/common';
import { ROLES } from '@/constants/roles';
import type { OrgTreeNode as OrgTreeNodeType } from '@/features/organization';
import { formatDepartmentName } from '@/utils';

interface OrgTreeNodeProps {
  node: OrgTreeNodeType;
  level?: number;
}

const OrgTreeNode = ({ node, level = 0 }: OrgTreeNodeProps) => {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(level === 0); // Root nodes expanded by default

  const hasChildren = node.children && node.children.length > 0;
  const indentPadding = level * 24; // 24px per level

  const handleNodeClick = () => {
    navigate(`/employees/${node._id}`);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div className="w-full">
      <div
        style={{ paddingLeft: `${indentPadding}px` }}
        className="flex items-center space-x-3 py-3 px-4 hover:bg-gray-50 cursor-pointer transition-colors border-b border-gray-100"
        onClick={handleNodeClick}
      >
        <button
          onClick={handleToggle}
          className={`flex-shrink-0 p-1 rounded transition-colors ${
            hasChildren
              ? 'hover:bg-gray-200 text-gray-600'
              : 'invisible'
          }`}
          disabled={!hasChildren}
        >
          {hasChildren && (
            isExpanded ? (
              <FiChevronDown className="w-5 h-5" />
            ) : (
              <FiChevronRight className="w-5 h-5" />
            )
          )}
        </button>

        <ProfileAvatar
          src={node.profileImage}
          name={node.name || `${node.firstName || ''} ${node.lastName || ''}`.trim()}
          alt={node.name || `${node.firstName || ''} ${node.lastName || ''}`.trim()}
          size="md"
          className="border-2 border-gray-200"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {node.name || `${node.firstName} ${node.lastName}`}
            </p>
            {hasChildren && (
              <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium text-blue-700 bg-blue-100 rounded-full">
                {node.children.length}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2 mt-0.5">
            {node.designation && (
              <span className="text-xs text-gray-600 truncate">
                {node.designation}
              </span>
            )}
            {node.designation && node.department && (
              <span className="text-xs text-gray-400">•</span>
            )}
            {node.department && (
              <span className="text-xs text-gray-500 truncate">
                {formatDepartmentName(node.department)}
              </span>
            )}
          </div>
        </div>

        {node.role !== ROLES.EMPLOYEE && (
          <div className="flex-shrink-0">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                node.role === ROLES.SUPER_ADMIN
                  ? 'bg-purple-100 text-purple-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {node.role === ROLES.SUPER_ADMIN ? 'Super Admin' : 'HR Manager'}
            </span>
          </div>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="bg-gray-50/30">
          {node.children.map((child) => (
            <OrgTreeNode key={child._id} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export default OrgTreeNode;
