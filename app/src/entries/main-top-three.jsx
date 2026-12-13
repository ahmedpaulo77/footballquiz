import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App.jsx';
import Top3Game from '../components/Top3Game.jsx';
import rawQuiz from '../data/quizzes/top-three.json';
import '../styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App Game={Top3Game} rawQuiz={rawQuiz} />
  </StrictMode>,
);
