import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#141414',
            color: '#F5F5F5',
            border: '1px solid #2A2A2A',
            fontFamily: 'Geist, sans-serif',
            fontSize: '13px',
          },
          success: { iconTheme: { primary: '#C8A97E', secondary: '#141414' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#141414' } },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
