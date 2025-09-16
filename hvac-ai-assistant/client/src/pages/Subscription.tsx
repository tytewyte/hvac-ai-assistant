import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  CircularProgress,
  Alert,
  Paper
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { post } from '../utils/api';

interface Plan {
  id: string;
  name: string;
  price: number;
  interval: string;
  currency: string;
  description: string;
  features: string[];
  popular?: boolean;
}

const Subscription: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [processing, setProcessing] = useState<string | null>(null);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/stripe/plans', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch subscription plans');
      }
      
      const data = await response.json();
      setPlans(data);
    } catch (err) {
      setError('Failed to load subscription plans');
      console.error('Error fetching plans:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (planId: string) => {
    try {
      setProcessing(planId);
      setError('');

      const response = await post('/stripe/create-checkout-session', {
        planId,
        successUrl: `${window.location.origin}/dashboard?success=true`,
        cancelUrl: `${window.location.origin}/subscription?canceled=true`
      });

      if (response.error) {
        throw new Error(response.error.message || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      window.location.href = response.data.url;

    } catch (err: any) {
      setError(err.message || 'Failed to start subscription');
      console.error('Subscription error:', err);
    } finally {
      setProcessing(null);
    }
  };

  const getPopularPlan = () => {
    return plans.find(plan => plan.popular);
  };

  const formatPrice = (price: number, currency: string, interval: string) => {
    const formattedPrice = (price / 100).toFixed(2);
    return `$${formattedPrice}/${interval}`;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <TrendingUpIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
        <Typography variant="h3" component="h1" gutterBottom>
          Choose Your Plan
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Select the perfect plan for your HVAC troubleshooting needs. 
          All plans include our advanced AI assistant and comprehensive support.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={4}>
        {plans.map((plan) => (
          <Grid item xs={12} md={4} key={plan.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                border: plan.popular ? 2 : 1,
                borderColor: plan.popular ? 'primary.main' : 'divider',
                transform: plan.popular ? 'scale(1.02)' : 'none',
                transition: 'transform 0.2s ease-in-out',
                '&:hover': {
                  transform: plan.popular ? 'scale(1.05)' : 'scale(1.02)',
                  boxShadow: 6
                }
              }}
            >
              {plan.popular && (
                <Chip
                  label="Most Popular"
                  color="primary"
                  icon={<StarIcon />}
                  sx={{
                    position: 'absolute',
                    top: -12,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontWeight: 'bold'
                  }}
                />
              )}
              
              <CardContent sx={{ flexGrow: 1, p: 4 }}>
                <Typography variant="h5" component="h3" gutterBottom>
                  {plan.name}
                </Typography>
                
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h4" component="div" color="primary" gutterBottom>
                    {formatPrice(plan.price, plan.currency, plan.interval)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {plan.description}
                  </Typography>
                </Box>

                <List sx={{ mb: 3 }}>
                  {plan.features.map((feature, index) => (
                    <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <CheckCircleIcon color="success" fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={feature}
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  ))}
                </List>

                <Button
                  fullWidth
                  variant={plan.popular ? 'contained' : 'outlined'}
                  size="large"
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={!!processing}
                  sx={{
                    fontWeight: 'bold',
                    py: 1.5
                  }}
                >
                  {processing === plan.id ? (
                    <CircularProgress size={24} />
                  ) : currentUser ? (
                    'Subscribe Now'
                  ) : (
                    'Sign Up to Subscribe'
                  )}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 4, mt: 6, textAlign: 'center' }}>
        <Typography variant="h6" gutterBottom>
          Need a custom plan?
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Contact us for enterprise solutions, team plans, or custom integrations.
        </Typography>
        <Button
          variant="outlined"
          onClick={() => window.location.href = 'mailto:support@hvac-ai.com'}
        >
          Contact Sales
        </Button>
      </Paper>

      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          All plans include a 14-day money-back guarantee. No questions asked.
        </Typography>
      </Box>
    </Container>
  );
};

export default Subscription;