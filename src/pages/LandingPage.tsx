import '../components/landing/ornaments/ink.css';
import HeroSection from '../components/landing/HeroSection.tsx';
import ArtistProfile from '../components/landing/ArtistProfile';
import BirthdayCalendar from '../components/landing/BirthdayCalendar';
import PhotoCollage from '../components/landing/PhotoCollage';
import QuoteMarquee from '../components/landing/QuoteMarquee';
import LetterSection from '../components/letter/LetterSection.tsx';
import { landingLetter } from './landingLetter';

const quotes = [
  'CORTIS is a team effort. Not just us five but our crew behind us. For the future, I wish CORTIS can be a very big creative household',
  'We’re really just trying to be ourselves. I love keeping things unfiltered—capturing whatever I’m feeling right then and there, whatever springs to mind in the moment.',
  'I always like trying new things, and I didn’t want to get locked into one particular image.',
] as const;

export default function LandingPage() {
  return (
    <main className="relative overflow-clip bg-white">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yellowtail&display=swap" />
      <HeroSection />
      <LetterSection {...landingLetter} />
      <QuoteMarquee quotes={quotes} />
      <PhotoCollage />
      <ArtistProfile />
      <BirthdayCalendar />
    </main>
  );
}
