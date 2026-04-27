import React, { useState, useEffect, useMemo } from 'react';
import {
  Typography, Paper, Box, Grid, Button, CircularProgress,
  Alert, Divider, Card, CardContent, CardActions, TextField,
  FormControl, InputLabel, Select, MenuItem, Dialog, DialogActions, 
  DialogContent, DialogTitle
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';


const API_URL = 'https://g7dg8346l5.execute-api.us-east-2.amazonaws.com/dev';

const ClaimDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [token, setToken] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [payloadPreview, setPayloadPreview] = useState(null);

  const [assignment, setAssignment] = useState({
    assignmentType: 'appraisal',
    priority: 'Standard Priority',
    notes: 'Please inspect vehicle for damage assessment',
    routingType: 'Workgroup', // Default to Workgroup
    routingId: 'JC01' // Default routing ID
  });
  
  const [assignmentLoading, setAssignmentLoading] = useState(false);
  const [assignmentSuccess, setAssignmentSuccess] = useState(false);
  const [assignmentError, setAssignmentError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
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
        
        const authToken = tokenResponse.data.access_token;
        setToken(authToken);
        
        // Use the new endpoint to get real claim data
        try {
          const claimResponse = await axios.get(`${API_URL}/api/claims/${id}`, {
            headers: {
              'Authorization': `Bearer ${authToken}`
            }
          });
          
          setClaim(claimResponse.data);
        } catch (claimError) {
          console.error('Error fetching claim:', claimError);
          // Fall back to mock data if API call fails
          setClaim({
            id: id,
            claimNumber: `CLAIM-${id.substring(0, 6)}`,
            policyNumber: 'POL-123456',
            status: 'NEW',
            reportedDate: new Date().toISOString(),
            lossDate: new Date(Date.now() - 86400000).toISOString(),
            vehicle: {
              vin: '1HGCM82633A123456',
              year: '2020',
              make: 'Honda',
              model: 'Accord',
              type: 'PC',
              isDrivable: true
            }
          });
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleAssignmentChange = (e) => {
    const { name, value } = e.target;
    setAssignment({
      ...assignment,
      [name]: value
    });
  };

  const handleCreateAssignment = async () => {
    setAssignmentLoading(true);
    setAssignmentError('');
    setAssignmentSuccess(false);
    
    try {
      const response = await axios.post(
        `${API_URL}/api/claims/${id}/assignments`,
        assignment,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log('Assignment created:', response.data);
      setAssignmentSuccess(true);
      
      // Reset form
      setAssignment({
        assignmentType: 'appraisal',
        priority: 'Standard Priority',
        notes: 'Please inspect vehicle for damage assessment'
      });
      
    } catch (err) {
      console.error('Error creating assignment:', err);
      setAssignmentError(err.response?.data?.error || 'Failed to create assignment');
    } finally {
      setAssignmentLoading(false);
    }
  };

  // Add this function to generate the payload preview
const generatePayloadPreview = () => {
  // This simulates what the mitchell-client will do
  const payload = {
    assignmentMemo: assignment.notes || "Test",
    claim: {
      claimNum: claim.claimNumber || claim.id,
      claimStatus: "Open",
      policyNum: claim.policyNumber || "CA20165",
      policyCoverages: [
        {
          coverageCategory: "C",
          deductible: {
            deductibleStatus: "D2",
            deductibleAmt: 500
          }
        }
      ],
      reportedDateTime: claim.reportedDate || new Date().toISOString(),
      lossDateTime: claim.lossDate || new Date().toISOString(),
      causeOfLoss: claim.causeOfLoss || "ANI",
      lossDesc: claim.lossDesc || "Cyclist required medical treatment on scene",
      damageMemo: claim.damageDescription || assignment.notes || "dent in front passenger door",
      totalLossInd: claim.totalLoss ? "Y" : "U"
    },
    // Include all the fields from the known working payload
    // ... other fields as in the mitchell-client.js
    routingId: {
      idQualifierCode: "WAGroupID",
      id: assignment.routingId || "JC01"
    },
    // Add remaining fields from the payload example
    vehicle: {
      vin: claim.vehicle?.vin || "4T1B11HKXKU245025",
      licensePlate: {
        licensePlateNum: claim.vehicle?.licensePlate?.licensePlateNum || "2432424"
      },
      modelYear: claim.vehicle?.year || "2023",
      makeDesc: claim.vehicle?.make || "Honda",
      modelName: claim.vehicle?.model || "Civic",
      vehicleType: claim.vehicle?.type || "PC",
      condition: {
        drivableInd: claim.vehicle?.isDrivable ? "Y" : "N"
      }
    },
    ver: "5.2.17"
  };
  
  setPayloadPreview(payload);
  setPreviewOpen(true);
};

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!claim) {
    return <Alert severity="warning">Claim not found</Alert>;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Claim Details
        </Typography>
        <Button 
          variant="outlined" 
          onClick={() => navigate('/claims')}
        >
          Back to Claims
        </Button>
      </Box>

      <Paper sx={{ p: 3, mb: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle1">Claim ID</Typography>
            <Typography variant="body1">{claim.id}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle1">Claim Number</Typography>
            <Typography variant="body1">{claim.claimNumber}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle1">Policy Number</Typography>
            <Typography variant="body1">{claim.policyNumber}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle1">Status</Typography>
            <Typography variant="body1">{claim.status}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle1">Reported Date</Typography>
            <Typography variant="body1">
              {new Date(claim.reportedDate).toLocaleDateString()}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle1">Loss Date</Typography>
            <Typography variant="body1">
              {new Date(claim.lossDate).toLocaleDateString()}
            </Typography>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />
        
        <Typography variant="h6" gutterBottom>Vehicle Information</Typography>
        
        {claim.vehicle ? (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1">VIN</Typography>
              <Typography variant="body1">{claim.vehicle.vin || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1">Year/Make/Model</Typography>
              <Typography variant="body1">
                {`${claim.vehicle.year || ''} ${claim.vehicle.make || ''} ${claim.vehicle.model || ''}`}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1">Vehicle Type</Typography>
              <Typography variant="body1">
                {claim.vehicle.type === 'PC' ? 'Passenger Car' : 
                 claim.vehicle.type === 'LT' ? 'Light Truck' :
                 claim.vehicle.type === 'MT' ? 'Medium Truck' :
                 claim.vehicle.type === 'HT' ? 'Heavy Truck' :
                 claim.vehicle.type === 'MC' ? 'Motorcycle' : claim.vehicle.type}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1">Is Drivable</Typography>
              <Typography variant="body1">
                {claim.vehicle.isDrivable ? 'Yes' : 'No'}
              </Typography>
            </Grid>
          </Grid>
        ) : (
          <Typography variant="body1">No vehicle information available</Typography>
        )}
      </Paper>

      <Typography variant="h5" gutterBottom>Create Assignment</Typography>
      
      <Card sx={{ mb: 4 }}>
        <CardContent>
          {assignmentError && <Alert severity="error" sx={{ mb: 2 }}>{assignmentError}</Alert>}
          {assignmentSuccess && <Alert severity="success" sx={{ mb: 2 }}>Assignment created successfully!</Alert>}
          
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Assignment Type"
                name="assignmentType"
                value={assignment.assignmentType}
                onChange={handleAssignmentChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Priority"
                name="priority"
                value={assignment.priority}
                onChange={handleAssignmentChange}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel id="routing-type-label">Routing Type</InputLabel>
          <Select
            labelId="routing-type-label"
            name="routingType"
            value={assignment.routingType}
            onChange={handleAssignmentChange}
            label="Routing Type"
          >
            <MenuItem value="Estimator">Estimator</MenuItem>
            <MenuItem value="Workgroup">Workgroup (Dispatch Center)</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label={assignment.routingType === "Estimator" ? "Estimator ID" : "Workgroup ID"}
          name="routingId"
          value={assignment.routingId}
          onChange={handleAssignmentChange}
          helperText={assignment.routingType === "Estimator" ? "Enter the estimator ID" : "Enter the workgroup/dispatch center ID (e.g., JC01)"}
        />
      </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Notes"
                name="notes"
                value={assignment.notes}
                onChange={handleAssignmentChange}
              />
            </Grid>
          </Grid>
        </CardContent>
        <CardActions>
  <Button 
    variant="outlined"
    color="secondary"
    onClick={generatePayloadPreview}
    disabled={!token}
    sx={{ mr: 2 }}
  >
    Preview Payload
  </Button>
  <Button 
    variant="contained" 
    color="primary"
    onClick={handleCreateAssignment}
    disabled={assignmentLoading || !token}
  >
    {assignmentLoading ? 'Creating...' : 'Create Assignment'}
  </Button>
</CardActions>
      </Card>
      <>
  <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="md" fullWidth>
    <DialogTitle>Mitchell API Payload Preview</DialogTitle>
    <DialogContent>
      <Paper sx={{ p: 2, maxHeight: '60vh', overflow: 'auto' }}>
        <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {JSON.stringify(payloadPreview, null, 2)}
        </pre>
      </Paper>
    </DialogContent>
    <DialogActions>
      <Button onClick={() => setPreviewOpen(false)}>Close</Button>
    </DialogActions>
  </Dialog>
</>
    </Box>
  );
};

export default ClaimDetails;