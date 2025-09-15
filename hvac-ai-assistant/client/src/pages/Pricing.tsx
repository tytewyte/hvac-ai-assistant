import React from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  Button, 
  List, 
  ListItem, 
  ListItemIcon, 
  ListItemText, 
  Divider, 
  Paper,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { CheckCircle as CheckCircleIcon, Star as StarIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for trying out the basics',
    features: [
      '2 AI troubleshooting sessions per month',
      'Basic troubleshooting guidance',
      'Email support',
      'Access to knowledge base'
    ],
    buttonText: 'Get Started',
    popular: false,
    highlight: false
  },
  {
    name: 'Professional',
    price: '$9',
    period: 'per month',
    description: 'For HVAC professionals who need regular assistance',
    features: [
      'Unlimited AI troubleshooting',
      'Priority responses',
      'Email & chat support',
      'Save chat history',
      'Advanced diagnostics',
      'PDF export'
    ],
    buttonText: 'Choose Professional',
    popular: true,
    highlight: true
  },
  {
    name: 'Business',
    price: '$79',
    period: 'per year',
    description: 'Best value - save 25%',
    features: [
      'Everything in Professional',
      'Priority support',
      'Team member access',
      'Custom workflows',
      'API access',
      'Dedicated account manager'
    ],
    buttonText: 'Choose Business',
    popular: false,
    highlight: false
  },
  {
    name: 'Enterprise',
    price: '$199',
    period: 'one-time',
    description: 'Lifetime access to all features',
    features: [
      'Everything in Business',
      'Lifetime updates',
      'Unlimited team members',
      'Custom AI training',
      'White-label solution',
      'Dedicated support'
    ],
    buttonText: 'Get Lifetime Access',
    popular: false,
    highlight: false
  }
];

const Pricing: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleSelectPlan = (planName: string) => {
    if (currentUser) {
      // Redirect to checkout with the selected plan
      navigate('/checkout', { state: { plan: planName } });
    } else {
      // Redirect to signup with the plan as a parameter
      navigate('/signup', { state: { plan: planName } });
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      <Box textAlign="center" mb={8}>
        <Typography 
          variant="h3" 
          component="h1" 
          gutterBottom 
          sx={{ fontWeight: 700 }}
        >
          Simple, Transparent Pricing
        </Typography>
        <Typography 
          variant="h6" 
          color="textSecondary" 
          maxWidth="700px" 
          mx="auto"
        >
          Choose the perfect plan for your HVAC business needs. Start with our free tier and upgrade anytime.
        </Typography>
      </Box>

      <Grid container spacing={4} alignItems="center" justifyContent="center">
        {plans.map((plan, index) => (
          <Grid 
            item 
            xs={12} 
            md={6} 
            lg={3} 
            key={plan.name}
            sx={{
              position: 'relative',
              transform: plan.highlight && !isMobile ? 'scale(1.05)' : 'scale(1)',
              transition: 'transform 0.3s ease-in-out',
              zIndex: plan.highlight ? 1 : 0,
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {plan.popular && (
              <Box 
                sx={{
                  position: 'absolute',
                  top: -12,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  backgroundColor: theme.palette.secondary.main,
                  color: 'white',
                  px: 2,
                  py: 0.5,
                  borderRadius: 4,
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  zIndex: 2
                }}
              >
                <StarIcon sx={{ fontSize: '1rem', mr: 0.5 }} />
                MOST POPULAR
              </Box>
            )}
            <Card 
              elevation={plan.highlight ? 4 : 2}
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                border: plan.highlight 
                  ? `2px solid ${theme.palette.primary.main}` 
                  : '2px solid transparent',
                borderRadius: 2,
                overflow: 'hidden',
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-5px)',
                  boxShadow: theme.shadows[8],
                },
              }}
            >
              <Box 
                sx={{ 
                  backgroundColor: plan.highlight 
                    ? theme.palette.primary.main 
                    : theme.palette.background.paper,
                  color: plan.highlight ? 'white' : 'inherit',
                  p: 3,
                  textAlign: 'center',
                  borderBottom: `1px solid ${theme.palette.divider}`
                }}
              >
                <Typography 
                  variant="h5" 
                  component="h2" 
                  gutterBottom
                  sx={{ fontWeight: 600 }}
                >
                  {plan.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', mb: 1 }}>
                  <Typography variant="h3" component="div" sx={{ fontWeight: 700, lineHeight: 1 }}>
                    {plan.price}
                  </Typography>
                  {plan.period !== 'forever' && (
                    <Typography 
                      variant="subtitle1" 
                      color={plan.highlight ? 'rgba(255, 255, 255, 0.8)' : 'text.secondary'}
                      sx={{ ml: 1 }}
                    >
                      /{plan.period}
                    </Typography>
                  )}
                </Box>
                <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                  {plan.description}
                </Typography>
              </Box>
              
              <CardContent sx={{ flexGrow: 1, p: 0 }}>
                <List>
                  {plan.features.map((feature, idx) => (
                    <React.Fragment key={idx}>
                      <ListItem>
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          <CheckCircleIcon color={plan.highlight ? 'secondary' : 'primary'} />
                        </ListItemIcon>
                        <ListItemText 
                          primary={feature} 
                          primaryTypographyProps={{
                            variant: 'body2',
                            color: 'text.primary'
                          }}
                        />
                      </ListItem>
                      {idx < plan.features.length - 1 && <Divider component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
              
              <Box sx={{ p: 3, pt: 0 }}>
                <Button
                  fullWidth
                  variant={plan.highlight ? 'contained' : 'outlined'}
                  color={plan.highlight ? 'secondary' : 'primary'}
                  size="large"
                  onClick={() => handleSelectPlan(plan.name)}
                  sx={{
                    py: 1.5,
                    fontWeight: 600,
                    borderRadius: 2,
                    textTransform: 'none',
                    fontSize: '1.1rem',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: 3,
                    },
                    transition: 'all 0.2s ease-in-out',
                  }}
                >
                  {plan.buttonText}
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box mt={8} textAlign="center">
        <Typography variant="h5" gutterBottom>
          Need a custom plan?
        </Typography>
        <Typography color="textSecondary" paragraph>
          We offer custom solutions for large teams and enterprise customers.
        </Typography>
        <Button 
          variant="outlined" 
          color="primary" 
          size="large"
          sx={{ mt: 2 }}
        >
          Contact Sales
        </Button>
      </Box>

      <Box mt={8}>
        <Typography variant="h5" align="center" gutterBottom>
          Frequently Asked Questions
        </Typography>
        <Grid container spacing={4} sx={{ mt: 2 }}>
          {[
            {
              question: 'Can I change plans later?',
              answer: 'Yes, you can upgrade or downgrade your plan at any time. Your subscription will be prorated accordingly.'
            },
            {
              question: 'Is there a free trial?',
              answer: 'Yes! Our free tier allows you to try the service with 2 AI troubleshooting sessions per month.'
            },
            {
              question: 'What payment methods do you accept?',
              answer: 'We accept all major credit cards, PayPal, and bank transfers for annual plans.'
            },
            {
              question: 'How do I cancel my subscription?',
              answer: 'You can cancel your subscription at any time from your account settings. No questions asked.'
            },
            {
              question: 'Do you offer discounts for non-profits?',
              answer: 'Yes, we offer special pricing for educational institutions and non-profit organizations.'
            },
            {
              question: 'Is my data secure?',
              answer: 'Absolutely. We use bank-grade security and encryption to protect all your data.'
            }
          ].map((faq, index) => (
            <Grid item xs={12} sm={6} key={index}>
              <Paper 
                elevation={0} 
                sx={{ 
                  p: 3, 
                  height: '100%',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: 1
                  },
                  transition: 'all 0.2s ease-in-out'
                }}
              >
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  {faq.question}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {faq.answer}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
};

export default Pricing;
