import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  CircularProgress,
  Alert,
  Grid,
  Divider
} from '@mui/material';
import {
  Check as CheckIcon,
  Warning as WarningIcon,
  TrendingUp as TrendingUpIcon,
  Settings as SettingsIcon
} from '@mui/icons-material';
import { post } from '../utils/api';

interface Subscription {
  hasSubscription: boolean;
  status?: string;
  currentPeriodEnd?: number;
  cancelAtPeriodEnd?: boolean;
  plan?: {
    id: string;
    name: string;
    amount: number;
    interval: string;
  };
}

interface SubscriptionManagementProps {
  onSubscriptionUpdate?: () => void;
}

const SubscriptionManagement: React.FC<SubscriptionManagementProps> = ({
  onSubscriptionUpdate
}) => {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchSubscription();
  }, []);

  const fetchSubscription = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/stripe/subscription', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch subscription');
      }
      
      const data = await response.json();
      setSubscription(data);
    } catch (err) {
      setError('Failed to load subscription information');
      console.error('Error fetching subscription:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    try {
      setProcessing(true);
      setError('');

      const response = await post('/stripe/create-portal-session', {
        returnUrl: `${window.location.origin}/dashboard`
      });

      if (response.error) {
        throw new Error(response.error.message || 'Failed to create portal session');
      }

      // Redirect to Stripe Customer Portal
      window.location.href = response.data.url;
      
      if (onSubscriptionUpdate) {
        onSubscriptionUpdate();
      }

    } catch (err: any) {
      setError(err.message || 'Failed to manage subscription');
      console.error('Subscription management error:', err);
    } finally {
      setProcessing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'past_due': return 'warning';
      case 'canceled': return 'error';
      case 'incomplete': return 'warning';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckIcon />;
      case 'past_due': return <WarningIcon />;
      default: return <WarningIcon />;
    }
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
      <Typography variant="h5" gutterBottom>
        Subscription Management
      </Typography>
      
      {!subscription?.hasSubscription ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', p: 4 }}>
            <TrendingUpIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Active Subscription
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              You're currently on the Free tier with limited AI requests. 
              Upgrade to unlock more features and higher usage limits.
            </Typography>
            <Button 
              variant="contained" 
              size="large"
              onClick={() => window.location.href = '/subscription'}
            >
              View Plans
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Current Plan
                </Typography>
                
                <Box sx={{ mb: 2 }}>
                  <Chip
                    label={subscription.status?.toUpperCase()}
                    color={getStatusColor(subscription.status || '')}
                    icon={getStatusIcon(subscription.status || '')}
                    sx={{ mb: 2 }}
                  />
                </Box>

                {subscription.plan && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h5" gutterBottom>
                      {subscription.plan.name}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      ${subscription.plan.amount} / {subscription.plan.interval}
                    </Typography>
                  </Box>
                )}

                {subscription.currentPeriodEnd && (
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" gutterBottom>
                      Next Billing Date
                    </Typography>
                    <Typography variant="body1">
                      {new Date(subscription.currentPeriodEnd * 1000).toLocaleDateString()}
                    </Typography>
                  </Box>
                )}

                {subscription.cancelAtPeriodEnd && (
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    Your subscription will cancel at the end of the current billing period.
                  </Alert>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Manage Subscription
                </Typography>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  Update your payment method, change your plan, or cancel your subscription 
                  through the secure customer portal.
                </Typography>

                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={processing ? <CircularProgress size={16} /> : <SettingsIcon />}
                  onClick={handleManageSubscription}
                  disabled={processing}
                  sx={{ mb: 2 }}
                >
                  {processing ? 'Loading...' : 'Manage Subscription'}
                </Button>

                <Divider sx={{ my: 2 }} />

                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Need help with your subscription? Contact support at support@hvac-ai.com
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {processing && (
        <Alert severity="info" sx={{ mt: 2 }}>
          Redirecting to subscription management portal...
        </Alert>
      )}
    </Box>
  );
};

export default SubscriptionManagement;