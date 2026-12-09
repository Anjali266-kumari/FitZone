import personalTrainingImg from '../assets/images/service-personal-training.webp';
import strengthTrainingImg from '../assets/images/service-strength-training.webp';
import cardioTrainingImg from '../assets/images/service-cardio-training.webp';
import weightTrainingImg from '../assets/images/service-weight-training.webp';
import fitnessGuidanceImg from '../assets/images/service-fitness-guidance.webp';
import workoutPlanningImg from '../assets/images/service-workout-planning.webp';

export const SERVICES_DATA = [
  {
    id: 'personal-training',
    tag: '1-ON-1 COACHING',
    title: 'Personal Training',
    image: personalTrainingImg,
    alt: 'Personal trainer coaching kettlebell form',
    summary:
      'One-on-one coaching tailored to your body composition, biomechanics, and performance milestones.',
    details:
      'Work directly with a nationally accredited FitZone trainer who designs every session around your movement mechanics, injury history, and performance targets. Every rep is monitored for form efficiency and progressive overload.',
    benefits: [
      'Dedicated biomechanics & mobility screening',
      'Live technique feedback on compound lifts',
      'Weekly accountability check-ins & milestone tracking',
    ],
    focus: 'Fat Loss · Strength · Athletic Conditioning',
  },
  {
    id: 'strength-training',
    tag: 'BARBELL & POWER',
    title: 'Strength Training',
    image: strengthTrainingImg,
    alt: 'Olympic barbell with calibrated strength plates',
    summary:
      'Progressive barbell and power-rack programming built to maximize raw force and lean muscle.',
    details:
      'Train on competition-grade power racks with calibrated Eleiko plates and competition bars. Our structured strength cycles emphasize squat, bench, deadlift, and overhead press progressions with measurable PR tracking.',
    benefits: [
      'Competition-spec power racks and calibrated plates',
      'Periodized 1RM and volume progression blocks',
      'Spotting and technical form support from floor coaches',
    ],
    focus: 'Maximal Strength · Powerlifting · Core Stability',
  },
  {
    id: 'cardio-training',
    tag: 'ENDURANCE ZONE',
    title: 'Cardio Training',
    image: cardioTrainingImg,
    alt: 'Curved treadmills and air bikes in dark cardio studio',
    summary:
      'Heart-rate zone conditioning on curved treadmills, Concept2 rowers, and assault air bikes.',
    details:
      'Elevate VO2 max and metabolic stamina in our low-glare conditioning studio. Pair self-powered curved treadmills, Concept2 ergometers, and assault air bikes with structured Zone 2 aerobic base or high-output HIIT intervals.',
    benefits: [
      'Non-motorized curved treadmills & Concept2 rowers',
      'Heart-rate Zone 2 & anaerobic HIIT protocols',
      'Low-impact joint-friendly endurance intervals',
    ],
    focus: 'VO2 Max · Stamina · Metabolic Conditioning',
  },
  {
    id: 'weight-training',
    tag: 'HYPERTROPHY FLOOR',
    title: 'Weight Training',
    image: weightTrainingImg,
    alt: 'Matte black dumbbell rack in FitZone',
    summary:
      'Precision dumbbell bays up to 60 kg and plate-loaded machines for targeted hypertrophy.',
    details:
      'Shape balanced musculature across biomechanically tuned plate-loaded and pin-selected machines alongside expansive matte-black dumbbell bays ranging up to 60 kg per hand, arranged for uninterrupted supersets.',
    benefits: [
      'Matte-black dumbbell bays ranging up to 60 kg',
      'Biomechanically aligned isolation & cable stations',
      'Spacious floor layout designed for peak-hour flow',
    ],
    focus: 'Muscle Hypertrophy · Symmetry · Isolation',
  },
  {
    id: 'fitness-guidance',
    tag: 'BIOMETRIC TRACKING',
    title: 'Fitness Guidance',
    image: fitnessGuidanceImg,
    alt: 'Fitness specialist reviewing digital assessment with member',
    summary:
      'Monthly InBody composition scans, posture checks, and recovery guidance from floor coaches.',
    details:
      'Eliminate guesswork with objective body composition metrics. Floor coaches interpret segmental muscle balance, body-fat trends, posture alignment, and recovery readiness so your training plan evolves with your data.',
    benefits: [
      'Monthly InBody body composition & skeletal muscle scans',
      'Postural alignment and joint-mobility checkpoints',
      'Practical nutrition & sleep recovery guidelines',
    ],
    focus: 'Body Composition · Posture · Recovery',
  },
  {
    id: 'workout-planning',
    tag: 'STRUCTURED SPLITS',
    title: 'Workout Planning',
    image: workoutPlanningImg,
    alt: 'Athlete preparing beside bench and barbell',
    summary:
      'Structured 4-week and 12-week split schedules designed around your weekly availability.',
    details:
      'Stay consistent whether you train three days a week or six. Our coaches map out balanced push/pull/legs, upper/lower, or full-body blocks with exact rep ranges, tempo cues, and deload weeks.',
    benefits: [
      'Custom 4-week and 12-week training split roadmaps',
      'Flexible 3-day, 4-day, or 6-day weekly schedules',
      'Built-in deload pacing to prevent burnout',
    ],
    focus: 'Consistency · Periodization · Long-Term Progress',
  },
];
