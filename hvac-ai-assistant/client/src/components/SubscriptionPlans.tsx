import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Check as CheckIcon,
  Star as StarIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { post } from '../utils/api';

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: string;
  features: string[];
}

interface SubscriptionPlansProps {
  onSubscriptionSuccess?: () => void;
  currentPlan?: string;
}

const SubscriptionPlans: React.FC<SubscriptionPlansProps> = ({
  onSubscriptionSuccess,
  currentPlan
}) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [processing, setProcessing] = useState<string>('');

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/stripe/plans');
      
      if (!response.ok) {
        throw new Error('Failed to fetch plans');
      }
      
      const data = await response.json();
      setPlans(data.plans || []);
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
        priceId: planId,
        successUrl: `${window.location.origin}/dashboard?subscription=success`,
        cancelUrl: `${window.location.origin}/dashboard?subscription=canceled`
      });

      if (response.error) {
        throw new Error(response.error.message || 'Failed to create checkout session');
      }

      // Redirect to Stripe Checkout
      window.location.href = response.data.url;
      
      if (onSubscriptionSuccess) {
        onSubscriptionSuccess();
      }

    } catch (err: any) {
      setError(err.message || 'Failed to initiate subscription');
      console.error('Subscription error:', err);
    } finally {
      setProcessing('');
    }
  };

  const getPopularPlan = (plan: Plan) => {
    return plan.name.toLowerCase().includes('pro');
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" align="center" gutterBottom>
        Choose Your Plan
      </Typography>
      <Typography variant="body1" align="center" color="text.secondary" sx={{ mb: 4 }}>
        Select the plan that best fits your HVAC AI assistant needs
      </Typography>

      <Grid container spacing={3} justifyContent="center">
        {plans.map((plan) => {
          const isPopular = getPopularPlan(plan);
          const isCurrentPlan = currentPlan === plan.id;
          
          return (
            <Grid item xs={12} md={4} key={plan.id}>
              <Card 
                sx={{ 
                  height: '100%',
                  border: isPopular ? 2 : 1,
                  borderColor: isPopular ? 'primary.main' : 'divider',
                  position: 'relative',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6
                  }
                }}
              >
                {isPopular && (
                  <Chip
                    label="Most Popular"
                    color="primary"
                    icon={<StarIcon />}
                    sx={{ 
                      position: 'absolute', 
                      top: -12, 
                      right: 16,
                      fontWeight: 'bold'
                    }}
                  />
                )}
                
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Typography variant="h5" gutterBottom>
                      {plan.name}
                    </Typography>
                    <Typography variant="h4" color="primary" sx={{ fontWeight: 'bold' }}>
                      ${plan.price}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      per {plan.interval}
                    </Typography>
                  </Box>

                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {plan.description}
                  </Typography>

                  <Box sx={{ mb: 3 }}>
                    {plan.features.map((feature, index) => (
                      <Box 
                        key={index} 
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          mb: 1 
                        }}
                      >
                        <CheckIcon color="success" sx={{ fontSize: 16, mr: 1 }} />
                        <Typography variant="body2">
                          {feature}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  <Button
                    fullWidth
                    variant={isPopular ? "contained" : "outlined"}
                    size="large"
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={!!processing || isCurrentPlan}
                    startIcon={
                      processing === plan.id ? <CircularProgress size={16} /> : 
                      isCurrentPlan ? <CheckIcon /> : <TrendingUpIcon />
                    }
                  >
                    {processing === plan.id ? 'Processing...' : 
                     isCurrentPlan ? 'Current Plan' : 
                     `Subscribe ${plan.interval === 'year' ? 'Annually' : 'Monthly'}`}
                  </Button>
                  
                  {isCurrentPlan && (
                    <Typography 
                      variant="caption" 
                      color="success.main" 
                      sx={{ 
                        display: 'block', 
                        textAlign: 'center', 
                        mt: 1 
                      }}
                    >
                      Your current plan
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {processing && (
        <Alert severity="info" sx={{ mt: 2 }}>
          Redirecting to secure payment processing...
        </Alert>
      )}
    </Box>
  );
};

export default SubscriptionPlans;