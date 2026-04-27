import React, { useState } from 'react';
import {
  Typography,
  Paper,
  Box,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'https://g7dg8346l5.execute-api.us-east-2.amazonaws.com/dev';

const ClaimCreate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  // Updated with default values for vehicle
  const [claim, setClaim] = useState({
    claimNumber: `CLAIM-${new Date().getTime().toString().slice(-6)}`,
    policyNumber: 'POL-123456',
    reportedDate: new Date().toISOString().split('T')[0],
    lossDate: new Date().toISOString().split('T')[0],
    vehicle: {
      vin: "JHMGE8G32DC017576",
      licensePlate: {
        licensePlateNum: "QWERTY"
      },
      type: 'PC',
      isDrivable: true
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setClaim({
        ...claim,
        [parent]: {
          ...claim[parent],
          [child]: value
        }
      });
    } else {
      setClaim({
        ...claim,
        [name]: value
      });
    }
  };

  // Special handler for license plate (nested object)
  const handleLicensePlateChange = (e) => {
    setClaim({
      ...claim,
      vehicle: {
        ...claim.vehicle,
        licensePlate: {
          licensePlateNum: e.target.value
        }
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Transform the data for API submission
    const submitData = {
      ...claim,
      vehicle: {
        ...claim.vehicle,
        isDrivable: claim.vehicle.isDrivable // Ensure boolean value
      }
    };

    try {
      // Get token first
      const tokenResponse = await axios.post(`${API_URL}/oauth/token`, 
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: 'mitchell_demo_client',
          client_secret: 'mitchell_demo_secret'
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );
      
      const token = tokenResponse.data.access_token;
      
      // Create claim - log the payload for debugging
      console.log("Submitting claim payload:", JSON.stringify(submitData));
      
      const response = await axios.post(`${API_URL}/api/claims`, submitData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Claim created:', response.data);
      setSuccess(true);
      
      // Navigate to claim details after 2 seconds
      setTimeout(() => {
        navigate(`/claims/${response.data.id}`);
      }, 2000);
      
    } catch (err) {
      console.error('Error creating claim:', err);
      setError(err.response?.data?.error || 'Failed to create claim');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Create New Claim
      </Typography>
      
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      
      <Paper sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Claim Number"
                name="claimNumber"
                value={claim.claimNumber}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Policy Number"
                name="policyNumber"
                value={claim.policyNumber}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Reported Date"
                type="date"
                name="reportedDate"
                value={claim.reportedDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Loss Date"
                type="date"
                name="lossDate"
                value={claim.lossDate}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Vehicle Information
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="VIN"
                name="vehicle.vin"
                value={claim.vehicle.vin}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="License Plate"
                name="licensePlate"
                value={claim.vehicle.licensePlate.licensePlateNum}
                onChange={handleLicensePlateChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="vehicle-type-label">Vehicle Type</InputLabel>
                <Select
                  labelId="vehicle-type-label"
                  name="vehicle.type"
                  value={claim.vehicle.type}
                  onChange={handleChange}
                  label="Vehicle Type"
                >
                  <MenuItem value="PC">Passenger Car</MenuItem>
                  <MenuItem value="LT">Light Truck</MenuItem>
                  <MenuItem value="MT">Medium Truck</MenuItem>
                  <MenuItem value="HT">Heavy Truck</MenuItem>
                  <MenuItem value="MC">Motorcycle</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel id="drivable-label">Is Vehicle Drivable?</InputLabel>
                <Select
                  labelId="drivable-label"
                  name="vehicle.isDrivable"
                  value={claim.vehicle.isDrivable}
                  onChange={handleChange}
                  label="Is Vehicle Drivable?"
                >
                  <MenuItem value={true}>Yes</MenuItem>
                  <MenuItem value={false}>No</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sx={{ mt: 2 }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Claim'}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>
      
      <Snackbar
        open={success}
        autoHideDuration={2000}
        onClose={() => setSuccess(false)}
      >
        <Alert severity="success">Claim created successfully!</Alert>
      </Snackbar>
    </Box>
  );
};

export default ClaimCreate;