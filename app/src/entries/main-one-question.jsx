import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App.jsx';
import PointsGame from '../components/PointsGame.jsx';
import rawQuiz from '../data/quizzes/one-question.json';
import '../styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App Game={PointsGame} rawQuiz={rawQuiz} />
  </StrictMode>,
);
