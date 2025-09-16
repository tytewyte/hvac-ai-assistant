import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  IconButton,
  CircularProgress,
  Avatar,
  useTheme,
  Tooltip
} from '@mui/material';
import { Send as SendIcon } from '@mui/icons-material';
import { post } from '../utils/api';

export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

interface AIChatProps {
  messages: Message[];
  onNewMessage: (message: Message) => void;
  loading: boolean;
  onLoadingChange: (loading: boolean) => void;
  onUsageUpdate: () => void;
}

const AIChat: React.FC<AIChatProps> = ({
  messages,
  onNewMessage,
  loading,
  onLoadingChange,
  onUsageUpdate
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: 'user',
      timestamp: new Date()
    };

    onNewMessage(userMessage);
    setInput('');
    onLoadingChange(true);

    try {
      // Call actual AI API
      const response = await post('/ai/chat', {
        message: input,
        systemType: 'General Inquiry'
      });
      
      if (response.error) {
        throw new Error(response.error.message);
      }
      
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: response.data.response || 'I received your message but couldn\'t generate a response.',
        sender: 'ai',
        timestamp: new Date()
      };
      
      onNewMessage(aiResponse);
      
      // Refresh usage info after successful AI call
      onUsageUpdate();
      
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'Sorry, I encountered an error. Please try again later.',
        sender: 'ai',
        timestamp: new Date()
      };
      onNewMessage(errorMessage);
    } finally {
      onLoadingChange(false);
    }
  };

  return (
    <Box sx={{ 
      flex: 1, 
      display: 'flex', 
      flexDirection: 'column',
      overflow: 'hidden',
      backgroundColor: theme.palette.background.default
    }}>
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
      </Box>
    </Box>
  );
};

export default AIChat;