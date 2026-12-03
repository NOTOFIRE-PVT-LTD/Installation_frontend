import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined';

export default function ComplaintDetailOverview({ formData, handleChange, complaint }) {
  const photos = formData?.photos || complaint?.photos || [];

  return (
    <Paper elevation={0} sx={{ p: 2, borderRadius: '12px', border: '1px solid #E2D3BE', bgcolor: '#FFFDF8', mb: 2.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#3A230B', mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
        <PersonOutlineIcon sx={{ color: '#8C5E28', fontSize: 20 }} /> Customer & Equipment Info
      </Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="Customer Name" value={formData.customerName} onChange={(e) => handleChange('customerName', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="Designation" value={formData.designation || ''} onChange={(e) => handleChange('designation', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="Division" value={formData.division || ''} onChange={(e) => handleChange('division', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="Contact Mobile" value={formData.contactNumber} onChange={(e) => handleChange('contactNumber', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="WhatsApp Number" value={formData.whatsappNumber} onChange={(e) => handleChange('whatsappNumber', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="Customer Email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="Organization / Railway" value={formData.customerOrganization} onChange={(e) => handleChange('customerOrganization', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="Site / Station Location" value={formData.customerLocation} onChange={(e) => handleChange('customerLocation', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="Equipment / Product Name" value={formData.productName} onChange={(e) => handleChange('productName', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField fullWidth size="small" label="Modal No. / Serial No." value={formData.productSerialNumber} onChange={(e) => handleChange('productSerialNumber', e.target.value)} />
        </Grid>
        {photos.length > 0 && (
          <Grid item xs={12}>
            <Box sx={{ mt: 1, pt: 1.5, borderTop: '1px dashed #E2D3BE' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: '#583714', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                <AttachFileOutlinedIcon sx={{ fontSize: 16 }} /> Attached Media ({photos.length})
              </Typography>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" sx={{ gap: 1 }}>
                {photos.map((p, i) => (
                  <Box
                    key={i}
                    component="a"
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    sx={{ width: 76, height: 76, borderRadius: '8px', overflow: 'hidden', border: '1.5px solid #D4A34E', display: 'block' }}
                  >
                    <Box component="img" src={p.url} alt={`media-${i}`} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </Box>
                ))}
              </Stack>
            </Box>
          </Grid>
        )}
      </Grid>
    </Paper>
  );
}
