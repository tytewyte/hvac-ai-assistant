import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  CircularProgress
} from '@mui/material';
import { MedicalInformation as MedicalInformationIcon } from '@mui/icons-material';

interface DiagnosisDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    symptoms: string;
    systemType: string;
    systemAge: string;
  }) => Promise<void>;
  loading: boolean;
}

const DiagnosisDialog: React.FC<DiagnosisDialogProps> = ({
  open,
  onClose,
  onSubmit,
  loading
}) => {
  const [symptoms, setSymptoms] = useState('');
  const [systemType, setSystemType] = useState('');
  const [systemAge, setSystemAge] = useState('');

  const handleSubmit = async () => {
    if (symptoms.trim() && systemType && systemAge) {
      await onSubmit({ symptoms, systemType, systemAge });
      setSymptoms('');
      setSystemType('');
      setSystemAge('');
    }
  };

  const handleClose = () => {
    if (!loading) {
      setSymptoms('');
      setSystemType('');
      setSystemAge('');
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <MedicalInformationIcon />
          <Typography variant="h6">System Diagnosis</Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Symptoms & Issues"
            multiline
            rows={4}
            fullWidth
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Describe the symptoms or issues you're experiencing with your HVAC system..."
            variant="outlined"
          />
          
          <FormControl fullWidth>
            <InputLabel>System Type</InputLabel>
            <Select
              value={systemType}
              label="System Type"
              onChange={(e) => setSystemType(e.target.value)}
            >
              <MenuItem value="central_ac">Central Air Conditioning</MenuItem>
              <MenuItem value="heat_pump">Heat Pump</MenuItem>
              <MenuItem value="furnace">Furnace</MenuItem>
              <MenuItem value="mini_split">Mini-Split System</MenuItem>
              <MenuItem value="window_ac">Window AC Unit</MenuItem>
              <MenuItem value="other">Other</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl fullWidth>
            <InputLabel>System Age</InputLabel>
            <Select
              value={systemAge}
              label="System Age"
              onChange={(e) => setSystemAge(e.target.value)}
            >
              <MenuItem value="less_than_5">Less than 5 years</MenuItem>
              <MenuItem value="5_10">5-10 years</MenuItem>
              <MenuItem value="10_15">10-15 years</MenuItem>
              <MenuItem value="15_20">15-20 years</MenuItem>
              <MenuItem value="over_20">Over 20 years</MenuItem>
              <MenuItem value="unknown">Unknown</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={loading || !symptoms.trim() || !systemType || !systemAge}
          startIcon={loading ? <CircularProgress size={16} /> : null}
        >
          {loading ? 'Analyzing...' : 'Analyze & Diagnose'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DiagnosisDialog;