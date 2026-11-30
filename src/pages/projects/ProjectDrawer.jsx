import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Drawer from '@mui/material/Drawer';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import CircularProgress from '@mui/material/CircularProgress';
import { useAuth } from '../../hooks/useAuth';
import ProjectDrawerHeader from './ProjectDrawerHeader';
import ProjectDetailsTab from './ProjectDetailsTab';
import ProjectCadDrawingTab from './ProjectCadDrawingTab';
import ProjectStationsTab from './ProjectStationsTab';
import ProjectDailyReportingTab from './ProjectDailyReportingTab';
import { projectProgress } from '../../utils/projectFlow';

function resolveStatusChip(pct) {
  if (pct >= 100) return { label: 'Completed', color: '#15803d', bg: '#dcfce7' };
  if (pct > 0) return { label: 'In Progress', color: '#1d4ed8', bg: '#dbeafe' };
  return { label: 'Not Started', color: '#64748b', bg: '#f1f5f9' };
}

const TABS_SX = {
  minHeight: 40,
  px: 1,
  borderBottom: '1px solid',
  borderColor: 'divider',
  bgcolor: '#fafbfc',
  '& .MuiTab-root': { minHeight: 40, py: 0.75, px: 1.5, fontSize: '0.75rem', fontWeight: 600, textTransform: 'none' },
  '& .Mui-selected': { color: '#0f766e' },
  '& .MuiTabs-indicator': { bgcolor: '#0f766e', height: 2 },
};

export default function ProjectDrawer({ open, project, loading = false, onClose, onProjectSaved }) {
  const navigate = useNavigate();
  const { isAdmin, permissions } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [currentProject, setCurrentProject] = useState(project);

  const canManageProjectDetails = isAdmin ? Boolean(permissions?.projects) : false;
  const canContributeToProject = isAdmin ? Boolean(permissions?.projects) : permissions ? permissions.projects !== false : true;
  const canViewCadDrawings = isAdmin ? Boolean(permissions?.cadDrawing) : permissions ? permissions.cadDrawing !== false : true;

  useEffect(() => {
    if (open) {
      setCurrentProject(project);
      setActiveTab(0);
    }
  }, [open, project]);

  const isNew = !loading && !currentProject;
  const showExisting = !loading && Boolean(currentProject);
  const { pct, commissioned, total } = showExisting ? projectProgress(currentProject) : { pct: 0, commissioned: 0, total: 0 };

  const handleSaved = (saved) => {
    setCurrentProject(saved);
    onProjectSaved?.(saved);
  };

  const handleOpenFullPage = () => {
    if (!currentProject?._id) return;
    onClose();
    navigate(`/projects/${currentProject._id}`);
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{ zIndex: (t) => t.zIndex.drawer + 2 }}
      PaperProps={{ sx: { borderRadius: 0, boxShadow: '-8px 0 32px rgba(31, 42, 68, 0.1)' } }}
    >
      <Box sx={{ width: { xs: '100vw', sm: 720 }, maxWidth: '100vw', display: 'flex', flexDirection: 'column', height: '100%', bgcolor: '#fff' }}>
        <ProjectDrawerHeader
          loading={loading}
          isNew={isNew}
          showExisting={showExisting}
          project={currentProject}
          pct={pct}
          commissioned={commissioned}
          total={total}
          statusChip={resolveStatusChip(pct)}
          onOpenFullPage={handleOpenFullPage}
          onClose={onClose}
        />

        {!isNew && (
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} variant="scrollable" scrollButtons="auto" sx={TABS_SX}>
            <Tab label="Details" disabled={loading} />
            <Tab label="Cad Drawing" disabled={loading || !canViewCadDrawings} />
            <Tab label="Stations" disabled={loading || !canContributeToProject} />
            <Tab label="Daily Reporting" disabled={loading || !canContributeToProject} />
          </Tabs>
        )}

        <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
          {loading ? (
            <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }}>
              <CircularProgress size={28} />
              <Typography color="text.secondary" sx={{ mt: 1.5, fontSize: '0.75rem' }}>
                Loading project details…
              </Typography>
            </Stack>
          ) : (
            <>
              {(isNew || activeTab === 0) && (
                <ProjectDetailsTab project={currentProject} canManage={canManageProjectDetails || isNew} isAdmin={isAdmin} onSaved={handleSaved} />
              )}
              {!isNew && activeTab === 1 && <ProjectCadDrawingTab project={currentProject} />}
              {!isNew && activeTab === 2 && (
                <ProjectStationsTab project={currentProject} canManage={canContributeToProject} onProjectUpdated={handleSaved} onNavigateAway={onClose} />
              )}
              {!isNew && activeTab === 3 && (
                <ProjectDailyReportingTab project={currentProject} canManage={canContributeToProject} onProjectUpdated={handleSaved} />
              )}
            </>
          )}
        </Box>
      </Box>
    </Drawer>
  );
}
