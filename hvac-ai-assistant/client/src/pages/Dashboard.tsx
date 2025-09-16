import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Tooltip,
  Chip,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { post } from '../utils/api';
import AIChat, { Message } from '../components/AIChat';
import AIToolsSidebar from '../components/AIToolsSidebar';
import DiagnosisDialog from '../components/DiagnosisDialog';
import { useAuth } from '../contexts/AuthContext';



const Dashboard: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [diagnoseDialogOpen, setDiagnoseDialogOpen] = useState(false);
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosisData, setDiagnosisData] = useState({
    symptoms: '',
    systemType: '',
    systemAge: ''
  });
  const [usageInfo, setUsageInfo] = useState<{
    currentUsage: number;
    monthlyLimit: number;
    subscriptionTier: string;
    resetDate: string;
  } | null>(null);
  const { currentUser } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Initial setup
  useEffect(() => {
    setMessages([
      {
        id: '1',
        content: 'Hello! I\'m your HVAC AI Assistant. I can help with troubleshooting, diagnostics, and maintenance advice. How can I assist you today?',
        sender: 'ai',
        timestamp: new Date()
      }
    ]);
    
    // Fetch usage information
    fetchUsageInfo();
  }, []);

  const handleQuickQuestionClick = (question: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      content: question,
      sender: 'user',
      timestamp: new Date()
    };
    handleNewMessage(userMessage);
  };
  
  const fetchUsageInfo = async () => {
    try {
      const response = await post('/ai/usage');
      if (response.data) {
        setUsageInfo(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch usage info:', error);
    }
  };

  const handleNewMessage = (message: Message) => {
    setMessages(prev => [...prev, message]);
  };
  
  const handleDiagnoseSubmit = async (data: { symptoms: string; systemType: string; systemAge: string }) => {
    setDiagnosisLoading(true);
    try {
      const response = await post('/ai/diagnose', data);
      const newMessage: Message = {
        id: Date.now().toString(),
        content: response.data.diagnosis,
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, newMessage]);
      setDiagnoseDialogOpen(false);
      await fetchUsageInfo();
    } catch (error) {
      console.error('Diagnosis error:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        content: 'Sorry, I encountered an error while analyzing your system. Please try again.',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setDiagnosisLoading(false);
    }
  };

  const getMaintenanceTips = async () => {
    setLoading(true);
    try {
      const response = await post('/ai/maintenance-tips', {});
      const newMessage: Message = {
        id: Date.now().toString(),
        content: response.data.tips,
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, newMessage]);
      await fetchUsageInfo();
    } catch (error) {
      console.error('Maintenance tips error:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        content: 'Sorry, I couldn\'t fetch maintenance tips at this time. Please try again later.',
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    'How often should I change my AC filter?',
    'Why is my HVAC system making strange noises?',
    'How to improve HVAC efficiency?',
    'What temperature should I set my thermostat?'
  ];

  return (
    <Box sx={{ display: 'flex', height: '100vh', backgroundColor: 'background.default' }}>
      {/* Sidebar */}
      <AIToolsSidebar
        onDiagnoseClick={() => setDiagnoseDialogOpen(true)}
        onMaintenanceTipsClick={getMaintenanceTips}
        onUsageInfoClick={fetchUsageInfo}
        usageInfo={usageInfo}
        onQuickQuestionClick={handleQuickQuestionClick}
      />

      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Paper 
          elevation={0} 
          sx={{ 
            p: 2, 
            borderBottom: 1, 
            borderColor: 'divider',
            backgroundColor: 'background.paper'
          }}
        >
          <Typography variant="h5">HVAC AI Assistant</Typography>
        </Paper>

        {/* Chat Area */}
        <AIChat
          messages={messages}
          onNewMessage={handleNewMessage}
          loading={loading}
          onLoadingChange={setLoading}
          onUsageUpdate={fetchUsageInfo}
        />
      </Box>

      {/* Diagnosis Dialog */}
      <DiagnosisDialog
        open={diagnoseDialogOpen}
        onClose={() => setDiagnoseDialogOpen(false)}
        onSubmit={handleDiagnoseSubmit}
        loading={diagnosisLoading}
      />
    </Box>
  );
};

export default Dashboard;
