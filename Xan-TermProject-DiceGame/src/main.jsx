//Xan's Dice Builder - CS295R Term Project
//An app that allows you to build a dice pool, pull hands of dice, and then use them to roll skills
//Written by Xan Kau, December 2026
//Used Copilot AI to help translate from my original html/css/js version to React, and to help with some of the more complex logic.
//As well as styling and Layout

//The images used for the bag, dice, and skill card backgrounds were created by Delaney Starr

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
