import { createRoot } from "react-dom/client";
import React from "react";
import App from "./App";
import "./index.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient.js";

// Load fonts
const loadFonts = () => {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&family=Open+Sans:wght@300;400;600;700&display=swap';
  document.head.appendChild(link);

  // Add font awesome for icons
  const iconScript = document.createElement('link');
  iconScript.rel = 'stylesheet';
  iconScript.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css';
  document.head.appendChild(iconScript);
};

// Set page title and metadata
const setupMetadata = () => {
  document.title = 'EduManage - School Management System';
  
  const metaDescription = document.createElement('meta');
  metaDescription.name = 'description';
  metaDescription.content = 'A comprehensive web-based school management system with multiple user roles and live streaming capabilities for educational content.';
  document.head.appendChild(metaDescription);
};

// Initialize the app
const initializeApp = () => {
  loadFonts();
  setupMetadata();
  
  createRoot(document.getElementById("root")).render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
};

initializeApp();