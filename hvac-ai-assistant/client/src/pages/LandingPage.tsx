import React from 'react';
import { Box, Button, Container, Typography, Grid, Paper, styled } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const HeroSection = styled(Box)(({ theme }) => ({
  minHeight: '80vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  textAlign: 'center',
  padding: theme.spacing(4),
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  borderRadius: theme.shape.borderRadius,
  marginBottom: theme.spacing(4),
}));

const FeatureCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  transition: 'transform 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: theme.shadows[8],
  },
}));

const features = [
  {
    title: 'AI-Powered Troubleshooting',
    description: 'Get instant help with HVAC system issues using our advanced AI assistant.',
    icon: '🔧',
  },
  {
    title: 'Knowledge Base',
    description: 'Access a comprehensive library of HVAC system information and solutions.',
    icon: '📚',
  },
  {
    title: 'Track Your Progress',
    description: 'Monitor your troubleshooting history and improve your skills with analytics.',
    icon: '📊',
  },
];

const LandingPage: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  return (
    <Box>
      <HeroSection>
        <Container maxWidth="md">
          <Typography variant="h2" component="h1" gutterBottom>
            HVAC AI Assistant
          </Typography>
          <Typography variant="h5" component="h2" gutterBottom>
            Your smart companion for HVAC troubleshooting and diagnostics
          </Typography>
          <Box mt={4}>
            {currentUser ? (
              <Button 
                variant="contained" 
                color="secondary" 
                size="large"
                onClick={() => navigate('/dashboard')}
              >
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button 
                  variant="contained" 
                  color="secondary" 
                  size="large"
                  onClick={() => navigate('/signup')}
                  sx={{ mr: 2 }}
                >
                  Get Started
                </Button>
                <Button 
                  variant="outlined" 
                  color="inherit" 
                  size="large"
                  onClick={() => navigate('/login')}
                >
                  Login
                </Button>
              </>
            )}
          </Box>
        </Container>
      </HeroSection>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h4" component="h2" align="center" gutterBottom>
          Features
        </Typography>
        <Grid container spacing={4} sx={{ mt: 2, mb: 8 }}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <FeatureCard elevation={3}>
                <Typography variant="h3" gutterBottom>
                  {feature.icon}
                </Typography>
                <Typography variant="h6" gutterBottom>
                  {feature.title}
                </Typography>
                <Typography color="textSecondary">
                  {feature.description}
                </Typography>
              </FeatureCard>
            </Grid>
          ))}
        </Grid>

        <Box textAlign="center" my={8}>
          <Typography variant="h4" gutterBottom>
            Ready to get started?
          </Typography>
          <Typography variant="subtitle1" color="textSecondary" paragraph>
            Join thousands of HVAC professionals who trust our AI assistant for their daily troubleshooting needs.
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            size="large"
            onClick={() => navigate(currentUser ? '/dashboard' : '/signup')}
          >
            {currentUser ? 'Go to Dashboard' : 'Sign Up Free'}
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default LandingPage;
