import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Button from '@mui/material/Button';
import CloseIcon from '@mui/icons-material/Close';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFolderOpen, faFolderPlus } from '@fortawesome/free-solid-svg-icons';
import { formatDate } from '../../utils/formatters';
import { PROJECT_OUTLINE_TEAL_BTN_SX } from './projectButtonStyles';

function SummaryStat({ label, value }) {
  return (
    <Box sx={{ minWidth: 0, flex: 1 }}>
      <Typography sx={{ fontSize: '0.625rem', fontWeight: 600, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </Typography>
      <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mt: 0.15, color: 'text.primary' }} noWrap title={String(value)}>
        {value}
      </Typography>
    </Box>
  );
}

function DrawerTitleBlock({ loading, isNew, showExisting, project }) {
  const subtitle = showExisting
    ? [project.panelSerialNo ? `Panel ${project.panelSerialNo}` : null, project.railwayZone, project.loaNo ? `LOA ${project.loaNo}` : null]
        .filter(Boolean)
        .join(' · ') || 'Project details'
    : 'Fill details below to create a new project';

  return (
    <Stack direction="row" spacing={1} alignItems="flex-start" sx={{ minWidth: 0, flex: 1 }}>
      <Box
        sx={{
          width: 28, height: 28, borderRadius: '8px', bgcolor: '#ccfbf1', color: '#0f766e',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0, mt: 0.15,
        }}
      >
        <FontAwesomeIcon icon={isNew ? faFolderPlus : faFolderOpen} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontWeight: 700, fontSize: '0.9375rem', lineHeight: 1.3 }}>
          {loading ? 'Loading project…' : isNew ? 'Add Project' : project.projectName}
        </Typography>
        {(showExisting || isNew) && (
          <Typography color="text.secondary" sx={{ fontSize: '0.6875rem', mt: 0.25 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

function ProjectProgressBanner({ project, pct, commissioned, total, statusChip }) {
  return (
    <Box sx={{ mt: 1.5 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={0.75} alignItems={{ xs: 'flex-start', sm: 'center' }} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
        <Chip size="small" label={statusChip.label} sx={{ bgcolor: statusChip.bg, color: statusChip.color, fontWeight: 600, border: 'none', height: 20 }} />
        <Typography sx={{ fontSize: '0.6875rem', fontWeight: 700, color: 'text.secondary' }}>
          {pct}% · {commissioned}/{total} stations
        </Typography>
        {project.targetDate && (
          <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
            · Target {formatDate(project.targetDate)}
          </Typography>
        )}
      </Stack>
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{
          height: 5, borderRadius: 999, bgcolor: '#e0f2f1', mb: 1.25,
          '& .MuiLinearProgress-bar': { borderRadius: 999, bgcolor: pct >= 100 ? '#23b26d' : '#0f766e' },
        }}
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 1.5 }} sx={{ p: 1, borderRadius: '8px', bgcolor: '#f8fafc', border: '1px solid', borderColor: 'divider' }}>
        <SummaryStat label="Installer" value={project.installerName || '—'} />
        <Box sx={{ width: '1px', bgcolor: 'divider', flexShrink: 0 }} />
        <SummaryStat label="Contractor" value={project.contractor || '—'} />
        <Box sx={{ width: '1px', bgcolor: 'divider', flexShrink: 0 }} />
        <SummaryStat label="Stations" value={`${project.stations?.length || 0}`} />
      </Stack>
    </Box>
  );
}

export default function ProjectDrawerHeader({ loading, isNew, showExisting, project, pct, commissioned, total, statusChip, onOpenFullPage, onClose }) {
  return (
    <Box sx={{ px: 1.75, pt: 1.5, pb: 1.25, background: 'linear-gradient(180deg, #e6fffb 0%, #ffffff 72%)', borderBottom: '1px solid', borderColor: 'divider' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.5}>
        <DrawerTitleBlock loading={loading} isNew={isNew} showExisting={showExisting} project={project} />
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ flexShrink: 0 }}>
          {showExisting && (
            <Button size="small" variant="outlined" endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />} onClick={onOpenFullPage} sx={PROJECT_OUTLINE_TEAL_BTN_SX}>
              Full page
            </Button>
          )}
          <IconButton
            aria-label="Close drawer"
            onClick={onClose}
            size="small"
            sx={{ borderRadius: '8px', bgcolor: '#fff', border: '1px solid', borderColor: 'divider' }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>
      {showExisting && (
        <ProjectProgressBanner project={project} pct={pct} commissioned={commissioned} total={total} statusChip={statusChip} />
      )}
    </Box>
  );
}
