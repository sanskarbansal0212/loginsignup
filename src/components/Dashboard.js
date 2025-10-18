import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import authService from '../services/authService';
import TaskManager from './TaskManager';

const Dashboard = () => {
  const { user, updateUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    bio: '',
    phone: '',
    location: ''
  });
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        bio: user.profile?.bio || '',
        phone: user.profile?.phone || '',
        location: user.profile?.location || ''
      });
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const statsData = await authService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updatedUser = await authService.updateProfile(profileData);
      updateUser(updatedUser.user);
      setEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setProfileData({
      name: user.name || '',
      bio: user.profile?.bio || '',
      phone: user.profile?.phone || '',
      location: user.profile?.location || ''
    });
    setEditing(false);
  };

  if (loading)
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Welcome, {user.name}!</h1>
        <p className="dashboard-subtitle">Manage your profile and tasks</p>
      </div>

      {/* Tab Navigation */}
      <div className="dashboard-tabs">
        <button
          onClick={() => setActiveTab('profile')}
          className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
        >
          👤 Profile
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`tab-button ${activeTab === 'tasks' ? 'active' : ''}`}
        >
          📋 Tasks
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && (
        <div className="dashboard-content">
          <div className="profile-section">
            <div className="section-title">
              <span>👤</span>
              Profile Information
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="btn btn-secondary"
                  style={{ marginLeft: 'auto', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                >
                  Edit
                </button>
              )}
            </div>

            <div className="profile-info">
              <div className="info-item">
                <label className="info-label">Name</label>
                {editing ? (
                  <input
                    type="text"
                    name="name"
                    value={profileData.name}
                    onChange={handleInputChange}
                    className="form-input"
                  />
                ) : (
                  <div className="info-value">{user.name}</div>
                )}
              </div>

              <div className="info-item">
                <label className="info-label">Email</label>
                <div className="info-value">{user.email}</div>
              </div>

              <div className="info-item">
                <label className="info-label">Bio</label>
                {editing ? (
                  <textarea
                    name="bio"
                    value={profileData.bio}
                    onChange={handleInputChange}
                    className="form-input"
                    rows="3"
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <div className="info-value">
                    {user.profile?.bio || 'No bio provided'}
                  </div>
                )}
              </div>

              <div className="info-item">
                <label className="info-label">Phone</label>
                {editing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="Your phone number"
                  />
                ) : (
                  <div className="info-value">
                    {user.profile?.phone || 'No phone provided'}
                  </div>
                )}
              </div>

              <div className="info-item">
                <label className="info-label">Location</label>
                {editing ? (
                  <input
                    type="text"
                    name="location"
                    value={profileData.location}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="Your location"
                  />
                ) : (
                  <div className="info-value">
                    {user.profile?.location || 'No location provided'}
                  </div>
                )}
              </div>

              {editing && (
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={handleCancel}
                    className="btn btn-secondary"
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="stats-section">
            <div className="section-title">
              <span>📊</span>
              Dashboard Stats
            </div>

            {stats && (
              <div className="stats-grid">
                <div className="stat-item">
                  <div className="stat-value">{stats.profileCompleteness}%</div>
                  <div className="stat-label">Profile Complete</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{stats.totalLogins}</div>
                  <div className="stat-label">Total Logins</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">
                    {new Date(stats.memberSince).toLocaleDateString()}
                  </div>
                  <div className="stat-label">Member Since</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">
                    {new Date(stats.lastLogin).toLocaleDateString()}
                  </div>
                  <div className="stat-label">Last Login</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="main-content">
          <TaskManager />
        </div>
      )}
    </div>
  );
};

export default Dashboard;