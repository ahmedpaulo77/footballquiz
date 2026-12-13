import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App.jsx';
import RiskGame from '../components/RiskGame.jsx';
import rawQuiz from '../data/quizzes/risk.json';
import '../styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App Game={RiskGame} rawQuiz={rawQuiz} />
  </StrictMode>,
);
