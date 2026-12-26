import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { prepareQuiz } from '../quiz/deckPhotos';
import InkArrow from './ornaments/InkArrow';
import sleepingCat from './sleeping-cat.svg';
import './QuizLink.css';

export default function QuizLink() {
  const quizLink = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import('../../pages/CatQuizPage').then(prepareQuiz);
    }, { rootMargin: '1400px 0px' });
    observer.observe(quizLink.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <Link ref={quizLink} id="quiz-link" className="landing-quiz-link" to="/landing/quiz" aria-label="Click here – Trắc nghiệm bạn là giống mèo nào?">
      <span className="ink-label" lang="en">Click here</span>
      <InkArrow />
      <img src={sleepingCat} alt="" width="252" height="188" loading="lazy" />
    </Link>
  );
}
