import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Avatar,
  CircularProgress,
  Alert,
  Grid,
  Divider,
  Chip,
  IconButton
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import { post } from '../utils/api';

interface UserProfileData {
  id: string;
  email: string;
  full_name?: string;
  phone?: string;
  company?: string;
  avatar_url?: string;
  created_at: string;
  subscription_tier: string;
  ai_requests_remaining: number;
}

interface UserProfileProps {
  onProfileUpdate?: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ onProfileUpdate }) => {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    full_name: '',
    phone: '',
    company: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/auth/profile', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }
      
      const data = await response.json();
      setProfile(data);
      setEditData({
        full_name: data.full_name || '',
        phone: data.phone || '',
        company: data.company || ''
      });
    } catch (err) {
      setError('Failed to load profile information');
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const response = await post('/auth/update-profile', editData);

      if (response.error) {
        throw new Error(response.error.message || 'Failed to update profile');
      }

      setProfile(prev => prev ? { ...prev, ...editData } : null);
      setIsEditing(false);
      setSuccess('Profile updated successfully!');
      
      if (onProfileUpdate) {
        onProfileUpdate();
      }

    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
      console.error('Profile update error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditData({
      full_name: profile?.full_name || '',
      phone: profile?.phone || '',
      company: profile?.company || ''
    });
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const getSubscriptionColor = (tier: string) => {
    switch (tier) {
      case 'premium': return 'success';
      case 'pro': return 'primary';
      case 'enterprise': return 'secondary';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!profile) {
    return (
      <Alert severity="error">
        Failed to load profile information
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        User Profile
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: 'primary.main'
                }}
                src={profile.avatar_url}
              >
                {profile.full_name ? profile.full_name.charAt(0) : <PersonIcon />}
              </Avatar>
              
              <Chip
                label={profile.subscription_tier.toUpperCase()}
                color={getSubscriptionColor(profile.subscription_tier)}
                sx={{ mb: 2 }}
              />

              <Typography variant="h6" gutterBottom>
                {profile.full_name || 'User'}
              </Typography>
              
              <Typography variant="body2" color="text.secondary">
                AI Requests Remaining: {profile.ai_requests_remaining}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Member since {new Date(profile.created_at).toLocaleDateString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Profile Information
                </Typography>
                
                {!isEditing ? (
                  <IconButton onClick={() => setIsEditing(true)}>
                    <EditIcon />
                  </IconButton>
                ) : (
                  <Box>
                    <IconButton onClick={handleSave} disabled={saving}>
                      {saving ? <CircularProgress size={16} /> : <SaveIcon />}
                    </IconButton>
                    <IconButton onClick={handleCancel}>
                      <CancelIcon />
                    </IconButton>
                  </Box>
                )}
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <EmailIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      Email
                    </Typography>
                  </Box>
                  <TextField
                    fullWidth
                    value={profile.email}
                    disabled
                    variant="outlined"
                    size="small"
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <PersonIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      Full Name
                    </Typography>
                  </Box>
                  <TextField
                    fullWidth
                    value={isEditing ? editData.full_name : profile.full_name || ''}
                    onChange={(e) => setEditData({ ...editData, full_name: e.target.value })}
                    disabled={!isEditing}
                    variant="outlined"
                    size="small"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <PhoneIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      Phone
                    </Typography>
                  </Box>
                  <TextField
                    fullWidth
                    value={isEditing ? editData.phone : profile.phone || ''}
                    onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                    disabled={!isEditing}
                    variant="outlined"
                    size="small"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <BusinessIcon sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      Company
                    </Typography>
                  </Box>
                  <TextField
                    fullWidth
                    value={isEditing ? editData.company : profile.company || ''}
                    onChange={(e) => setEditData({ ...editData, company: e.target.value })}
                    disabled={!isEditing}
                    variant="outlined"
                    size="small"
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 3 }} />

              <Typography variant="body2" color="text.secondary">
                User ID: {profile.id}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default UserProfile;