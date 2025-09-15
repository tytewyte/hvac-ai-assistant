import React, { useState, useRef, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  TextField, 
  IconButton, 
  Button, 
  Divider, 
  Tooltip,
  CircularProgress,
  Avatar,
  Grid,
  Card,
  CardContent,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { 
  Send as SendIcon, 
  Build as BuildIcon, 
  History as HistoryIcon,
  Lightbulb as LightbulbIcon,
  AccountCircle as AccountCircleIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

const Dashboard: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { currentUser } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Sample initial message
  useEffect(() => {
    setMessages([
      {
        id: '1',
        content: 'Hello! I\'m your HVAC AI Assistant. How can I help you troubleshoot today?',
        sender: 'ai',
        timestamp: new Date()
      }
    ]);
  }, []);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Simulate AI response (replace with actual API call)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: `I understand you're asking about: "${input}". This is a simulated response. In a real implementation, this would be connected to the AI model.`,
        sender: 'ai',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      setMessages(prev => [
        ...prev, 
        {
          id: (Date.now() + 1).toString(),
          content: 'Sorry, I encountered an error. Please try again later.',
          sender: 'ai',
          timestamp: new Date()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    'How do I fix a frozen AC unit?',
    'What\'s causing my furnace to short cycle?',
    'How to troubleshoot low airflow?',
    'Best practices for HVAC maintenance?'
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <Box 
        sx={{ 
          p: 2, 
          borderBottom: 1, 
          borderColor: 'divider',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: theme.palette.background.paper
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <BuildIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6" component="h1">
            HVAC AI Assistant
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Tooltip title="Account">
            <IconButton color="inherit" sx={{ ml: 1 }}>
              <AccountCircleIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Main Content */}
      <Box sx={{ 
        display: 'flex', 
        flex: 1, 
        overflow: 'hidden',
        flexDirection: isMobile ? 'column' : 'row' 
      }}>
        {/* Sidebar */}
        <Box 
          sx={{ 
            width: isMobile ? '100%' : 300, 
            borderRight: isMobile ? 'none' : 1, 
            borderBottom: isMobile ? 1 : 'none',
            borderColor: 'divider',
            p: 2,
            overflowY: 'auto',
            backgroundColor: theme.palette.background.default
          }}
        >
          <Typography variant="subtitle1" gutterBottom>
            Quick Actions
          </Typography>
          <Box sx={{ mb: 3 }}>
            <Button 
              variant="outlined" 
              fullWidth 
              startIcon={<HistoryIcon />}
              sx={{ mb: 1 }}
            >
              History
            </Button>
            <Button 
              variant="outlined" 
              fullWidth 
              startIcon={<LightbulbIcon />}
            >
              Tips & Tricks
            </Button>
          </Box>

          <Typography variant="subtitle1" gutterBottom>
            Common Issues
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
                  onClick={() => setInput(question)}
                >
                  <CardContent sx={{ p: 1.5 }}>
                    <Typography variant="body2">{question}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Chat Area */}
        <Box 
          sx={{ 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column',
            overflow: 'hidden',
            backgroundColor: theme.palette.background.default
          }}
        >
          {/* Messages */}
          <Box 
            sx={{ 
              flex: 1, 
              overflowY: 'auto', 
              p: 2,
              backgroundColor: theme.palette.background.paper
            }}
          >
            {messages.map((message) => (
              <Box 
                key={message.id}
                sx={{
                  display: 'flex',
                  justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                  mb: 2
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    maxWidth: '80%',
                    minWidth: '120px'
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      mb: 0.5,
                      justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start'
                    }}
                  >
                    <Avatar 
                      sx={{ 
                        width: 24, 
                        height: 24, 
                        mr: 1,
                        bgcolor: message.sender === 'user' ? 'primary.main' : 'secondary.main'
                      }}
                    >
                      {message.sender === 'user' ? 'U' : 'AI'}
                    </Avatar>
                    <Typography 
                      variant="caption" 
                      color="text.secondary"
                      sx={{ 
                        fontWeight: 500,
                        color: message.sender === 'user' 
                          ? theme.palette.primary.main 
                          : theme.palette.secondary.main
                      }}
                    >
                      {message.sender === 'user' ? 'You' : 'HVAC Assistant'}
                    </Typography>
                  </Box>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      backgroundColor: message.sender === 'user' 
                        ? theme.palette.primary.light 
                        : theme.palette.grey[100],
                      color: message.sender === 'user' 
                        ? theme.palette.primary.contrastText 
                        : 'text.primary',
                      borderTopLeftRadius: message.sender === 'user' ? 12 : 2,
                      borderTopRightRadius: message.sender === 'user' ? 2 : 12,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word'
                    }}
                  >
                    {message.content}
                  </Paper>
                  <Typography 
                    variant="caption" 
                    color="text.secondary" 
                    sx={{ 
                      alignSelf: message.sender === 'user' ? 'flex-end' : 'flex-start',
                      mt: 0.5
                    }}
                  >
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Typography>
                </Box>
              </Box>
            ))}
            {loading && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                    <Avatar sx={{ width: 24, height: 24, mr: 1, bgcolor: 'secondary.main' }}>AI</Avatar>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                      HVAC Assistant
                    </Typography>
                  </Box>
                  <Paper 
                    elevation={0} 
                    sx={{ 
                      p: 2, 
                      borderRadius: 2, 
                      backgroundColor: 'grey.100',
                      display: 'inline-flex',
                      alignItems: 'center'
                    }}
                  >
                    <CircularProgress size={16} sx={{ mr: 1 }} />
                    <Typography>Thinking...</Typography>
                  </Paper>
                </Box>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>

          {/* Input Area */}
          <Box 
            component="form" 
            onSubmit={handleSubmit}
            sx={{ 
              p: 2, 
              borderTop: 1, 
              borderColor: 'divider',
              backgroundColor: theme.palette.background.paper
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Ask me anything about HVAC troubleshooting..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                multiline
                maxRows={4}
                disabled={loading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 4,
                    backgroundColor: theme.palette.background.paper,
                    '& fieldset': {
                      borderColor: 'divider',
                    },
                    '&:hover fieldset': {
                      borderColor: 'primary.light',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: 'primary.main',
                    },
                  },
                }}
              />
              <Tooltip title="Send message">
                <span>
                  <IconButton 
                    color="primary" 
                    type="submit" 
                    disabled={!input.trim() || loading}
                    sx={{ ml: 1 }}
                  >
                    <SendIcon />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
            <Typography 
              variant="caption" 
              color="text.secondary" 
              sx={{ 
                display: 'block', 
                textAlign: 'right', 
                mt: 0.5 
              }}
            >
              Free tier: 2/2 interactions used
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Dashboard;
