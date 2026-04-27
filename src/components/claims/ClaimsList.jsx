import React, { useEffect, useState } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Typography,
  Box,
  CircularProgress,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'https://g7dg8346l5.execute-api.us-east-2.amazonaws.com/dev';

const ClaimsList = () => {
  const [claimsList, setClaimsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchClaims = async () => {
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
        
        // Fetch claims
        const response = await axios.get(`${API_URL}/api/claims`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        setClaimsList(response.data);
      } catch (error) {
        console.error('Error fetching claims:', error);
        setError('Failed to fetch claims');
      } finally {
        setLoading(false);
      }
    };

    fetchClaims();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Claims Management
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          onClick={() => navigate('/claims/new')}
        >
          Create New Claim
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ width: '100%', overflow: 'hidden' }}>
        <TableContainer sx={{ maxHeight: 440 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Claim Number</TableCell>
                <TableCell>Policy Number</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Reported Date</TableCell>
                <TableCell>Vehicle</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {claimsList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No claims found. Create your first claim!
                  </TableCell>
                </TableRow>
              ) : (
                claimsList.map((claim) => (
                  <TableRow key={claim.id} hover>
                    <TableCell>{claim.claimNumber}</TableCell>
                    <TableCell>{claim.policyNumber}</TableCell>
                    <TableCell>{claim.status}</TableCell>
                    <TableCell>
                      {new Date(claim.reportedDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {claim.vehicle ? `${claim.vehicle.year} ${claim.vehicle.make} ${claim.vehicle.model}` : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="outlined" 
                        size="small"
                        onClick={() => navigate(`/claims/${claim.id}`)}
                      >
                        View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default ClaimsList;