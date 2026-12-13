import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App.jsx';
import CluesGame from '../components/CluesGame.jsx';
import rawQuiz from '../data/quizzes/who-am-i.json';
import '../styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App Game={CluesGame} rawQuiz={rawQuiz} />
  </StrictMode>,
);
