import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App.jsx';
import CardsGame from '../components/CardsGame.jsx';
import rawQuiz from '../data/quizzes/cards.json';
import '../styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App Game={CardsGame} rawQuiz={rawQuiz} />
  </StrictMode>,
);
