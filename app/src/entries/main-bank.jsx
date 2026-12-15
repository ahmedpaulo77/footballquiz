import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App.jsx';
import BankGame from '../components/BankGame.jsx';
import rawQuiz from '../data/quizzes/bank.json';
import '../styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App Game={BankGame} rawQuiz={rawQuiz} />
  </StrictMode>,
);
