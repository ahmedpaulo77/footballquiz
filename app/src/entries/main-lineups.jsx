import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App.jsx';
import LineupGame from '../components/LineupGame.jsx';
import rawQuiz from '../data/quizzes/lineups.json';
import '../styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App Game={LineupGame} rawQuiz={rawQuiz} />
  </StrictMode>,
);
