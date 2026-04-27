import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Layout from './components/layout/Layout';
import ClaimsList from './components/claims/ClaimsList';
import ClaimCreate from './components/claims/ClaimCreate';
import ClaimDetails from './components/claims/ClaimDetails';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<ClaimCreate />} />
            <Route path="/claims" element={<ClaimsList />} />
            <Route path="/claims/new" element={<ClaimCreate />} />
            <Route path="/claims/:id" element={<ClaimDetails />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;