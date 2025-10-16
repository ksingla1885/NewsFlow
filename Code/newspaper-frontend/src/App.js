import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout/Layout';
import Dashboard from './pages/Dashboard';
import Hawkers from './pages/Hawkers';
import Customers from './pages/Customers';
import Newspapers from './pages/Newspapers';
import Subscriptions from './pages/Subscriptions';
import Billing from './pages/Billing';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="App">
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/hawkers" element={<Hawkers />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/newspapers" element={<Newspapers />} />
              <Route path="/subscriptions" element={<Subscriptions />} />
              <Route path="/billing" element={<Billing />} />
            </Routes>
          </Layout>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--toast-bg)',
                color: 'var(--toast-color)',
                border: '1px solid var(--toast-border)',
              },
            }}
          />
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
