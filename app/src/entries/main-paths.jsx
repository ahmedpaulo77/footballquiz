import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App.jsx';
import PathGame from '../components/PathGame.jsx';
import rawQuiz from '../data/quizzes/paths.json';
import '../styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App Game={PathGame} rawQuiz={rawQuiz} />
  </StrictMode>,
);
