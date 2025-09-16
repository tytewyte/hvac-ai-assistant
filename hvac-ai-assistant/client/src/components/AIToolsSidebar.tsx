import React from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Grid,
  Card,
  CardContent,
  useTheme
} from '@mui/material';
import {
  MedicalInformation as MedicalInformationIcon,
  Lightbulb as LightbulbIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';

interface UsageInfo {
  currentUsage: number;
  monthlyLimit: number;
  subscriptionTier: string;
  resetDate: string;
}

interface AIToolsSidebarProps {
  onDiagnoseClick: () => void;
  onMaintenanceTipsClick: () => void;
  onUsageInfoClick: () => void;
  usageInfo: UsageInfo | null;
  onQuickQuestionClick: (question: string) => void;
}

const quickQuestions = [
  'How often should I change my AC filter?',
  'Why is my HVAC system making strange noises?',
  'How to improve HVAC efficiency?',
  'What temperature should I set my thermostat?'
];

const AIToolsSidebar: React.FC<AIToolsSidebarProps> = ({
  onDiagnoseClick,
  onMaintenanceTipsClick,
  onUsageInfoClick,
  usageInfo,
  onQuickQuestionClick
}) => {
  const theme = useTheme();

  return (
    <Box 
      sx={{ 
        width: 300, 
        borderRight: 1, 
        borderColor: 'divider',
        p: 2,
        overflowY: 'auto',
        backgroundColor: theme.palette.background.default
      }}
    >
      <Typography variant="subtitle1" gutterBottom>
        AI Tools
      </Typography>
      <Box sx={{ mb: 3 }}>
        <Button 
          variant="outlined" 
          fullWidth 
          startIcon={<MedicalInformationIcon />}
          onClick={onDiagnoseClick}
          sx={{ mb: 1 }}
        >
          System Diagnosis
        </Button>
        <Button 
          variant="outlined" 
          fullWidth 
          startIcon={<LightbulbIcon />}
          onClick={onMaintenanceTipsClick}
          sx={{ mb: 1 }}
        >
          Maintenance Tips
        </Button>
        <Button 
          variant="outlined" 
          fullWidth 
          startIcon={<TrendingUpIcon />}
          onClick={onUsageInfoClick}
        >
          Usage Info
        </Button>
      </Box>
      
      {/* Usage Info Display */}
      {usageInfo && (
        <Box sx={{ mb: 3, p: 1.5, border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            Usage Status
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Chip 
              label={usageInfo.subscriptionTier} 
              size="small" 
              color={usageInfo.subscriptionTier === 'Free' ? 'default' : 'primary'}
              sx={{ mr: 1 }}
            />
            <Typography variant="body2">
              {usageInfo.currentUsage}/{usageInfo.monthlyLimit} requests
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            Resets: {new Date(usageInfo.resetDate).toLocaleDateString()}
          </Typography>
        </Box>
      )}

      <Typography variant="subtitle1" gutterBottom>
        Common Questions
      </Typography>
      <Grid container spacing={1}>
        {quickQuestions.map((question, index) => (
          <Grid item xs={12} key={index}>
            <Card 
              variant="outlined" 
              sx={{ 
                cursor: 'pointer',
                '&:hover': {
                  borderColor: 'primary.main',
                  backgroundColor: 'action.hover'
                },
                transition: 'all 0.2s'
              }}
              onClick={() => onQuickQuestionClick(question)}
            >
              <CardContent sx={{ p: 1.5 }}>
                <Typography variant="body2">{question}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default AIToolsSidebar;